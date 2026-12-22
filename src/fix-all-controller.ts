import * as vscode from "vscode";
import {
  FailureReason,
  fixAllInWorkspace,
  FixAllSteps,
  FileLint,
} from "./fix-all-workspace.js";
import type { LintJudgement, LintRun, ToolStatus } from "./linter.js";
import { ShellCheckSettings } from "./settings.js";
import { isShownInEditor } from "./utils/editors.js";
import { FileMatcher, FileSettings } from "./utils/filematcher.js";
import * as logging from "./utils/logging/index.js";
import { getWorkspaceFolderPath } from "./utils/path.js";

/** What the controller needs from the linter, one document at a time. */
export interface DocumentLinter {
  /** Undefined for a document that is not a shell script. */
  judge(document: vscode.TextDocument): Promise<LintJudgement | undefined>;
  /** Lints at once and updates the diagnostics. Undefined when it does not finish. */
  runLint(
    document: vscode.TextDocument,
    settings: ShellCheckSettings,
  ): Promise<LintRun | undefined>;
  /** Lints the way an event does: debounced, and only if `admitLint` agrees. */
  triggerLint(document: vscode.TextDocument): Promise<void>;
  clearResults(uri: vscode.Uri): void;
}

/** A file a run is linting. */
interface HeldFile {
  /** The run has the document open, so a lint asked for now is for a change. */
  opened: boolean;
  /** The document of the last lint asked for since then. */
  requested?: vscode.TextDocument;
  /** What every run that reaches the file meanwhile gets. */
  lint?: Promise<FileLint>;
}

/**
 * Runs the workspace fix-all, and keeps the lints that events ask for out of
 * its way: those of a file it is linting wait, and a file it cleared is not
 * linted until an editor shows it.
 */
export class FixAllController implements vscode.Disposable {
  /** Held from the start of a file's lint to its end. Closing the document
   * does not end it, so a reopened one waits as well. */
  private readonly held = new Map<string, HeldFile>();
  /** Files no editor showed when a run ended, until one shows them. Closing
   * or reopening them without an editor changes nothing. */
  private readonly cleared = new Set<string>();
  private readonly editorListener: vscode.Disposable;

  constructor(private readonly linter: DocumentLinter) {
    this.editorListener = vscode.window.onDidChangeVisibleTextEditors(
      async (editors) => {
        for (const { document } of editors) {
          if (this.cleared.has(document.uri.toString())) {
            await this.lintAgain(document);
          }
        }
      },
    );
  }

  public dispose(): void {
    this.editorListener.dispose();
  }

  public async run(steps?: Partial<FixAllSteps>): Promise<void> {
    await fixAllInWorkspace(
      {
        lintFile: (uri) => this.lintFile(uri),
        clearFile: (uri) => this.clearFile(uri),
      },
      steps,
    );
  }

  /**
   * Whether an event may lint the document now. One turned away because a run
   * is linting the document is made up for when that lint ends.
   */
  public admitLint(document: vscode.TextDocument): boolean {
    const key = document.uri.toString();
    const held = this.held.get(key);
    if (held) {
      // The run lints the text it opens, so the open event asks for nothing.
      if (held.opened) {
        held.requested = document;
      }
      return false;
    }
    if (this.cleared.has(key)) {
      if (!isShownInEditor(document.uri)) {
        return false;
      }
      this.cleared.delete(key);
    }
    return true;
  }

  /** An already admitted event predates the hold, so it needs no follow-up lint. */
  public canRunQueuedLint(uri: vscode.Uri): boolean {
    const key = uri.toString();
    return !this.held.has(key) && !this.cleared.has(key);
  }

  /** Lints a file, open or not. A second run shares a lint still going on. */
  private lintFile(uri: vscode.Uri): Promise<FileLint> {
    const key = uri.toString();
    const ongoing = this.held.get(key)?.lint;
    if (ongoing) {
      return ongoing;
    }

    const held: HeldFile = { opened: false };
    this.held.set(key, held);
    held.lint = this.lintHeld(uri, held).finally(() => {
      this.held.delete(key);
      this.lintIfRequested(held);
    });
    return held.lint;
  }

  private async lintHeld(uri: vscode.Uri, held: HeldFile): Promise<FileLint> {
    // An open document is already read, so only a closed one is judged before
    // it is opened. Otherwise an ignored file is read just to be skipped.
    const isOpen = vscode.workspace.textDocuments.some(
      (document) => document.uri.toString() === uri.toString(),
    );
    if (!isOpen && isIgnoredByPatterns(uri)) {
      return { kind: "skipped" };
    }

    try {
      const document = await vscode.workspace.openTextDocument(uri);
      held.opened = true;
      return await this.lintDocument(document);
    } catch (error) {
      logging.error("Unable to fix %s: %O", uri.toString(), error);
      return { kind: "failed", reason: "unreadable" };
    }
  }

  private async lintDocument(document: vscode.TextDocument): Promise<FileLint> {
    const judgement = await this.linter.judge(document);
    if (!judgement) {
      return { kind: "notShell" };
    }
    const { settings, verdict, toolStatus } = judgement;
    // Checked before the verdict, since a disabled document's tool is never
    // probed and the gate would call that a failed tool.
    if (!settings.enabled) {
      return { kind: "skipped" };
    }
    switch (verdict) {
      case "lint":
        break;
      case "outOfReach":
        return { kind: "failed", reason: "outOfReach" };
      case "toolFailed":
        return { kind: "failed", reason: toolFailureReason(toolStatus) };
      case "ignoredScheme":
      case "disabled":
      case "ignored":
        return { kind: "skipped" };
    }
    if (!settings.enableQuickFix) {
      return { kind: "quickFixOff" };
    }

    // A lint that timed out, failed or was superseded is a failure, not a
    // clean file.
    const run = await this.linter.runLint(document, settings);
    if (!run) {
      return { kind: "failed", reason: "lintUnfinished" };
    }
    // 0 is a clean file and 1 is findings; anything else is an error, which
    // the runner has logged.
    if (run.exitCode !== 0 && run.exitCode !== 1) {
      return { kind: "failed", reason: "toolError" };
    }
    return { kind: "linted", text: run.text, results: run.results };
  }

  /** Makes up for a lint that was turned away, so no diagnostics stay stale. */
  private lintIfRequested({ requested }: HeldFile): void {
    if (!requested || requested.isClosed) {
      return;
    }
    if (isShownInEditor(requested.uri)) {
      this.lintAgain(requested);
    } else {
      // The run clears it anyway, maybe before this lint would finish.
      this.clearFile(requested.uri);
    }
  }

  private async lintAgain(document: vscode.TextDocument): Promise<void> {
    try {
      await this.linter.triggerLint(document);
    } catch (error) {
      logging.error("Unable to lint %s: %O", document.uri.toString(), error);
    }
  }

  private clearFile(uri: vscode.Uri): void {
    const key = uri.toString();
    // Another run is linting it, and clears it when it ends.
    if (this.held.has(key)) {
      return;
    }
    this.linter.clearResults(uri);
    this.cleared.add(key);
  }
}

/** Whether `shellcheck.ignorePatterns` skips a file, read without opening it. */
function isIgnoredByPatterns(uri: vscode.Uri): boolean {
  const matcher = new FileMatcher();
  matcher.configure(
    vscode.workspace
      .getConfiguration("shellcheck", uri)
      .get<FileSettings>(ShellCheckSettings.keys.ignorePatterns, {}),
  );
  return matcher.excludes(uri.fsPath, getWorkspaceFolderPath(uri, false));
}

function toolFailureReason(status: ToolStatus | undefined): FailureReason {
  if (status?.ok === false && status.reason === "executableNotFound") {
    return "toolNotFound";
  }
  return "toolFailed";
}
