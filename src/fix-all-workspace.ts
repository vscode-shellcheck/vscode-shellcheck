import * as vscode from "vscode";
import { mergeFixAll } from "./fix-all.js";
import type { ParseResult } from "./parser.js";
import { isShownInEditor } from "./utils/editors.js";
import * as logging from "./utils/logging/index.js";

/** Shell scripts by extension. Open shell documents are added to the files found. */
const SHELL_SCRIPT_GLOB = "**/*.{sh,bash,ksh,dash,bats}";

const LINT_CONCURRENCY = 4;

/** Why a file could not be linted. `failureText` says it to the person. */
export type FailureReason =
  | "toolNotFound"
  // The version probe failed, so no file was linted.
  | "toolFailed"
  // It ran on this file but exited with an error, such as a bad argument.
  | "toolError"
  | "outOfReach"
  | "lintUnfinished"
  | "unreadable";

/** The outcome of linting one file for the run. */
export type FileLint =
  // `text` is what was linted, which the ranges in the results point into.
  | { kind: "linted"; text: string; results: readonly ParseResult[] }
  // Not a shell script, so it is left out of the counts.
  | { kind: "notShell" }
  // Ignored by configuration: `ignorePatterns`, `enable` or an ignored scheme.
  | { kind: "skipped" }
  | { kind: "quickFixOff" }
  | { kind: "failed"; reason: FailureReason };

export interface LintedFile {
  uri: vscode.Uri;
  lint: FileLint;
}

interface FileFix {
  uri: vscode.Uri;
  /** The text the fixes were made for. */
  text: string;
  /** The edits of each fix, after the overlap check. */
  fixes: vscode.TextEdit[][];
}

interface ReopenedFile extends FileFix {
  /** Missing when the file could not be opened again. */
  document?: vscode.TextDocument;
}

/** What the edit holds, or before it is built, what it would hold. */
interface EditCounts {
  fixedIssues: number;
  fixedFiles: number;
  /** Files left out because their text changed after it was linted. */
  changed: number;
}

/** What the dialog and the final notification report. */
interface RunTotals extends EditCounts {
  skipped: number;
  quickFixOff: number;
  failed: number;
  /** The reason of the first failed file, if any failed. */
  failureReason?: FailureReason;
}

/** What became of the edit. `previewed` does not say which changes were ticked. */
type Outcome = "applied" | "previewed" | "notApplied";

/** What the run needs from the linter: lint one file, and clear one that only the run linted. */
interface FixAllHost {
  lintFile(uri: vscode.Uri): Promise<FileLint>;
  clearFile(uri: vscode.Uri): void;
}

/** The steps a caller may replace. The defaults are the VS Code ones. */
export interface FixAllSteps {
  findShellScripts(): Promise<vscode.Uri[]>;
  /** Runs the lint task with a progress notification the person can cancel. */
  withProgress<T>(
    task: (
      progress: vscode.Progress<{ increment?: number; message?: string }>,
      token: vscode.CancellationToken,
    ) => Promise<T>,
  ): Promise<T>;
  /** Asks how to apply the fixes; `undefined` is a dialog cancel. */
  confirm(totals: RunTotals): Promise<"apply" | "preview" | undefined>;
  /** `needsConfirmation` says whether the entries await the refactor preview. */
  applyEdit(
    edit: vscode.WorkspaceEdit,
    needsConfirmation: boolean,
  ): Promise<boolean>;
  notify(message: string, ...actions: string[]): Promise<string | undefined>;
}

const DEFAULT_STEPS: FixAllSteps = {
  findShellScripts: shellScriptUris,
  withProgress: async (task) =>
    await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: vscode.l10n.t(
          "ShellCheck: Fixing shell scripts in the workspace",
        ),
        cancellable: true,
      },
      task,
    ),
  confirm: confirmFixes,
  applyEdit: async (edit) => await vscode.workspace.applyEdit(edit),
  notify: async (message, ...actions) =>
    await vscode.window.showInformationMessage(message, ...actions),
};

/**
 * Lints every shell script in the workspace, asks how to apply the fixes it
 * found, and applies them as one edit that a single undo reverts. The files
 * stay unsaved. No workspace-trust gate is needed: it lints workspace files
 * the same way lint-on-open does, and changes files only after the user chooses
 * Apply or Preview….
 */
export async function fixAllInWorkspace(
  host: FixAllHost,
  overrides: Partial<FixAllSteps> = {},
): Promise<void> {
  const steps: FixAllSteps = { ...DEFAULT_STEPS, ...overrides };

  const uris = await steps.findShellScripts();
  if (uris.length === 0) {
    await steps.notify(
      vscode.l10n.t("No shell scripts were found in the workspace."),
    );
    return;
  }

  const { lints, cancelled } = await steps.withProgress((progress, token) =>
    lintFiles(uris, host.lintFile, progress, token),
  );

  // A file no editor shows was opened only for the run, so its diagnostics go
  // even when the run was cancelled.
  for (const { uri } of lints) {
    if (!isShownInEditor(uri)) {
      host.clearFile(uri);
    }
  }

  if (cancelled) {
    await steps.notify(
      vscode.l10n.t("Fixing was cancelled. No file was changed."),
    );
    return;
  }

  const { files, totals } = planFixes(lints);
  if (totals.fixedFiles === 0) {
    await reportTotals(steps, totals, "notApplied");
    return;
  }

  // A dialog cancel is silent: nothing was changed, and nothing needs saying.
  const choice = await steps.confirm(totals);
  if (!choice) {
    return;
  }

  const needsConfirmation = choice === "preview";
  // Files can change during the run, the dialog and the reopening. From the
  // text check in `buildEdit` to `applyEdit`, nothing may be awaited.
  const reopened = await reopenFiles(files);
  const { edit, counts } = buildEdit(reopened, needsConfirmation);
  // The dialog counted every fix found; the report counts those in the edit.
  const finalTotals = { ...totals, ...counts };
  if (counts.fixedFiles === 0) {
    await reportTotals(steps, finalTotals, "notApplied");
    return;
  }

  const applied = await steps.applyEdit(edit, needsConfirmation);
  const doneOutcome = needsConfirmation ? "previewed" : "applied";
  await reportTotals(steps, finalTotals, applied ? doneOutcome : "notApplied");
}

/** Turns the lint outcomes of a run into the fixes it would apply, with counts. */
function planFixes(lints: readonly LintedFile[]): {
  files: FileFix[];
  totals: RunTotals;
} {
  const files: FileFix[] = [];
  const totals: RunTotals = {
    fixedIssues: 0,
    fixedFiles: 0,
    changed: 0,
    skipped: 0,
    quickFixOff: 0,
    failed: 0,
  };

  for (const { uri, lint } of lints) {
    switch (lint.kind) {
      case "linted": {
        const fixes = mergeFixAll(lint.results)?.kept ?? [];
        if (fixes.length > 0) {
          files.push({ uri, text: lint.text, fixes });
          totals.fixedIssues += fixes.length;
          totals.fixedFiles++;
        }
        break;
      }
      case "skipped":
        totals.skipped++;
        break;
      case "quickFixOff":
        totals.quickFixOff++;
        break;
      case "failed":
        totals.failed++;
        totals.failureReason = totals.failureReason ?? lint.reason;
        break;
      case "notShell":
        break;
    }
  }
  return { files, totals };
}

/**
 * One edit for the whole run, over the files that still hold the text their
 * fixes were made for, with the counts of what it holds and leaves out.
 */
function buildEdit(
  files: readonly ReopenedFile[],
  needsConfirmation: boolean,
): { edit: vscode.WorkspaceEdit; counts: EditCounts } {
  const metadata: vscode.WorkspaceEditEntryMetadata = {
    needsConfirmation,
    label: vscode.l10n.t("Fix all auto-fixable issues"),
  };
  const edit = new vscode.WorkspaceEdit();
  const counts: EditCounts = { fixedIssues: 0, fixedFiles: 0, changed: 0 };
  for (const { uri, text, fixes, document } of files) {
    // The text is compared, not the version: VS Code closes documents no editor
    // shows while a long run goes on, and a reopened one counts from 1 again.
    if (!document || document.isClosed || document.getText() !== text) {
      counts.changed++;
      continue;
    }
    const edits = needsConfirmation ? joinFixes(document, fixes) : fixes.flat();
    edit.set(
      uri,
      edits.map(
        (textEdit): [vscode.TextEdit, vscode.WorkspaceEditEntryMetadata] => [
          textEdit,
          metadata,
        ],
      ),
    );
    counts.fixedIssues += fixes.length;
    counts.fixedFiles++;
  }
  return { edit, counts };
}

/** Opens every file again, as VS Code may have closed some since their lint. */
async function reopenFiles(files: readonly FileFix[]): Promise<ReopenedFile[]> {
  const reopened: ReopenedFile[] = [];
  for (const file of files) {
    try {
      const document = await vscode.workspace.openTextDocument(file.uri);
      reopened.push({ ...file, document });
    } catch (error) {
      // Deleted since it was linted, for example.
      logging.warn("Unable to reopen %s: %O", file.uri.toString(), error);
      reopened.push(file);
    }
  }
  return reopened;
}

/**
 * Turns each fix into a single edit, since the refactor preview has a checkbox
 * per edit and half a fix, such as one of two quotes, breaks the script. Fixes
 * that overlap once joined, such as one nested in another, share one edit.
 */
function joinFixes(
  document: vscode.TextDocument,
  fixes: readonly vscode.TextEdit[][],
): vscode.TextEdit[] {
  const groups: { span: vscode.Range; edits: vscode.TextEdit[] }[] = [];
  const spans = fixes
    .map((edits) => ({
      span: edits.map(({ range }) => range).reduce((a, b) => a.union(b)),
      edits,
    }))
    .sort((a, b) => compareRanges(a.span, b.span));
  for (const { span, edits } of spans) {
    const last = groups.at(-1);
    if (last && span.start.isBefore(last.span.end)) {
      last.span = last.span.union(span);
      last.edits.push(...edits);
    } else {
      groups.push({ span, edits: [...edits] });
    }
  }
  return groups.map(({ span, edits }) => joinEdits(document, span, edits));
}

/** One edit over `span` that makes all the edits and keeps the text between them. */
function joinEdits(
  document: vscode.TextDocument,
  span: vscode.Range,
  edits: readonly vscode.TextEdit[],
): vscode.TextEdit {
  let newText = "";
  let position = span.start;
  for (const edit of edits.toSorted((a, b) =>
    compareRanges(a.range, b.range),
  )) {
    newText += document.getText(new vscode.Range(position, edit.range.start));
    newText += edit.newText;
    position = edit.range.end;
  }
  newText += document.getText(new vscode.Range(position, span.end));
  return vscode.TextEdit.replace(span, newText);
}

/**
 * Orders ranges by start, then end, so an insertion comes before a replacement
 * that starts at the same point.
 */
function compareRanges(a: vscode.Range, b: vscode.Range): number {
  return a.start.compareTo(b.start) || a.end.compareTo(b.end);
}

/** The files a run covers: the glob's matches and the open shell documents. */
async function shellScriptUris(): Promise<vscode.Uri[]> {
  const found = await vscode.workspace.findFiles(SHELL_SCRIPT_GLOB);
  const open = vscode.workspace.textDocuments
    .filter(
      (document) =>
        vscode.workspace.getWorkspaceFolder(document.uri) !== undefined,
    )
    .map((document) => document.uri);

  const unique = new Map(
    [...found, ...open].map((uri) => [uri.toString(), uri]),
  );
  return [...unique.values()];
}

/**
 * Lints the files on a few workers and reports progress per file. Once the
 * token is cancelled, no new file starts; the files already started finish.
 */
async function lintFiles(
  uris: readonly vscode.Uri[],
  lintFile: (uri: vscode.Uri) => Promise<FileLint>,
  progress: vscode.Progress<{ increment?: number; message?: string }>,
  token: vscode.CancellationToken,
): Promise<{ lints: LintedFile[]; cancelled: boolean }> {
  const lints: LintedFile[] = [];
  let next = 0;
  const worker = async (): Promise<void> => {
    while (!token.isCancellationRequested && next < uris.length) {
      const uri = uris[next++];
      lints.push({ uri, lint: await lintFile(uri) });
      progress.report({
        increment: 100 / uris.length,
        message: vscode.workspace.asRelativePath(uri),
      });
    }
  };

  const workerCount = Math.min(LINT_CONCURRENCY, uris.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return { lints, cancelled: token.isCancellationRequested };
}

/** The default confirm step: a modal with the counts and the two ways to apply. */
async function confirmFixes(
  totals: RunTotals,
): Promise<"apply" | "preview" | undefined> {
  const apply = vscode.l10n.t("Apply");
  const preview = vscode.l10n.t("Preview…");
  const choice = await vscode.window.showInformationMessage(
    vscode.l10n.t(
      "Apply {0} in {1}?",
      issueCount(totals.fixedIssues),
      fileCount(totals.fixedFiles),
    ),
    { modal: true },
    apply,
    preview,
  );
  if (choice === apply) {
    return "apply";
  }
  if (choice === preview) {
    return "preview";
  }
  return undefined;
}

/**
 * Says what the run did in one notification. The outcome says whether the
 * fixes were applied, and when none were found, whether that is because
 * files failed or changed.
 */
async function reportTotals(
  steps: FixAllSteps,
  totals: RunTotals,
  outcome: Outcome,
): Promise<void> {
  const lines: string[] = [];
  if (totals.fixedFiles > 0) {
    lines.push(outcomeText(totals, outcome));
  } else if (totals.failed > 0 || totals.changed > 0) {
    lines.push(vscode.l10n.t("Nothing was fixed."));
  } else {
    lines.push(vscode.l10n.t("No auto-fixable issues were found."));
  }
  if (totals.changed > 0) {
    lines.push(
      vscode.l10n.t(
        "Left out {0} that changed after linting.",
        fileCount(totals.changed),
      ),
    );
  }
  if (totals.skipped > 0) {
    lines.push(
      vscode.l10n.t("Skipped {0} by configuration.", fileCount(totals.skipped)),
    );
  }
  if (totals.failed > 0) {
    lines.push(
      vscode.l10n.t("{0} could not be linted.", fileCount(totals.failed)),
    );
    if (totals.failureReason) {
      lines.push(failureText(totals.failureReason));
    }
  }
  if (totals.quickFixOff === 0) {
    await steps.notify(lines.join(" "));
    return;
  }

  lines.push(
    vscode.l10n.t(
      "Quick fixes are disabled for {0}.",
      fileCount(totals.quickFixOff),
    ),
  );
  const enable = vscode.l10n.t("Enable");
  if ((await steps.notify(lines.join(" "), enable)) === enable) {
    await enableQuickFix();
  }
}

/** The first line of the report, for a run that built an edit. */
function outcomeText(totals: RunTotals, outcome: Outcome): string {
  switch (outcome) {
    case "applied":
      return vscode.l10n.t(
        "Fixed {0} in {1}.",
        issueCount(totals.fixedIssues),
        fileCount(totals.fixedFiles),
      );
    case "previewed":
      return vscode.l10n.t("Applied the changes selected in the preview.");
    case "notApplied":
      return vscode.l10n.t("The fixes were not applied.");
  }
}

// Each count has its own string, so the singular reads right in every language.
function issueCount(count: number): string {
  return count === 1
    ? vscode.l10n.t("1 issue")
    : vscode.l10n.t("{0} issues", count);
}

function fileCount(count: number): string {
  return count === 1
    ? vscode.l10n.t("1 file")
    : vscode.l10n.t("{0} files", count);
}

function failureText(reason: FailureReason): string {
  switch (reason) {
    case "toolNotFound":
      return vscode.l10n.t(
        "ShellCheck was not found. Check shellcheck.executablePath.",
      );
    case "toolFailed":
      return vscode.l10n.t("ShellCheck did not run.");
    case "toolError":
      return vscode.l10n.t(
        "ShellCheck exited with an error. The ShellCheck output has the details.",
      );
    case "outOfReach":
      return vscode.l10n.t(
        'The workspace is virtual, which only shellcheck.runtime "wasm" can lint.',
      );
    case "lintUnfinished":
      return vscode.l10n.t("ShellCheck did not finish linting the file.");
    case "unreadable":
      return vscode.l10n.t("The file could not be linted.");
  }
}

/** Turns quick fixes on for this workspace, or globally with no workspace open. */
async function enableQuickFix(): Promise<void> {
  const target = vscode.workspace.workspaceFolders
    ? vscode.ConfigurationTarget.Workspace
    : vscode.ConfigurationTarget.Global;
  await vscode.workspace
    .getConfiguration("shellcheck")
    .update("enableQuickFix", true, target);
}
