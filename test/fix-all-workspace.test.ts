import assert from "node:assert";
import * as vscode from "vscode";
import type { ParseResult } from "../src/parser.js";
import {
  FileLint,
  fixAllInWorkspace,
  FixAllSteps,
} from "../src/fix-all-workspace.js";
import { closeAllEditors, openDocument } from "./helpers.js";

const SCRIPT = "#!/bin/bash\necho $SHELL\n";
/** The `$SHELL` on line 1, which SC2086 asks to quote. */
const UNQUOTED = new vscode.Range(1, 5, 1, 11);
const FILE = vscode.Uri.parse("file:///workspace/script.sh");

/** A lint result whose quick fix replaces `range` in `uri` with `newText`. */
function fixableResult(
  uri: vscode.Uri,
  range: vscode.Range,
  newText: string,
): ParseResult {
  const codeAction = new vscode.CodeAction(
    "Quote it",
    vscode.CodeActionKind.QuickFix,
  );
  codeAction.edit = new vscode.WorkspaceEdit();
  codeAction.edit.replace(uri, range, newText);
  return {
    diagnostic: new vscode.Diagnostic(range, "SC2086"),
    codeAction,
  } as ParseResult;
}

/** A lint result whose quick fix inserts a quote on each side of `range`. */
function quotingResult(uri: vscode.Uri, range: vscode.Range): ParseResult {
  const codeAction = new vscode.CodeAction(
    "Quote it",
    vscode.CodeActionKind.QuickFix,
  );
  codeAction.edit = new vscode.WorkspaceEdit();
  // The parser lists the closing quote first.
  codeAction.edit.set(uri, [
    vscode.TextEdit.insert(range.end, '"'),
    vscode.TextEdit.insert(range.start, '"'),
  ]);
  return {
    diagnostic: new vscode.Diagnostic(range, "SC2086"),
    codeAction,
  } as ParseResult;
}

/** Inserts a line above the finding in `SCRIPT`. */
async function insertCommentLine(uri: vscode.Uri): Promise<void> {
  const edit = new vscode.WorkspaceEdit();
  edit.insert(uri, new vscode.Position(1, 0), "# a comment line\n");
  assert.ok(await vscode.workspace.applyEdit(edit));
}

/** A lint result that has no quick fix. */
function unfixableResult(range: vscode.Range): ParseResult {
  return {
    diagnostic: new vscode.Diagnostic(range, "SC2034"),
    codeAction: null,
  } as ParseResult;
}

suite("Fix all in workspace run", () => {
  teardown(async () => {
    await closeAllEditors();
  });

  /**
   * Runs the command over one script whose lint is `lint`. The steps the test
   * does not name answer nothing and change nothing.
   */
  async function runOn(
    uri: vscode.Uri,
    lint: FileLint,
    steps: Partial<FixAllSteps>,
    cleared: vscode.Uri[] = [],
  ): Promise<void> {
    await fixAllInWorkspace(
      { lintFile: async () => lint, clearFile: (uri) => cleared.push(uri) },
      {
        findShellScripts: async () => [uri],
        notify: async () => undefined,
        ...steps,
      },
    );
  }

  test("a run applies the fixes as one edit without confirmation when Apply is chosen", async () => {
    const document = await openDocument(SCRIPT, "shellscript");
    const modes: boolean[] = [];

    await runOn(
      document.uri,
      {
        kind: "linted",
        text: SCRIPT,
        results: [fixableResult(document.uri, UNQUOTED, '"$SHELL"')],
      },
      {
        confirm: async () => "apply",
        applyEdit: async (edit, needsConfirmation) => {
          modes.push(needsConfirmation);
          return await vscode.workspace.applyEdit(edit);
        },
      },
    );

    assert.deepStrictEqual(modes, [false]);
    assert.strictEqual(document.getText(), '#!/bin/bash\necho "$SHELL"\n');
  });

  test("a run applies the fixes as a refactor preview when Preview is chosen", async () => {
    const document = await openDocument(SCRIPT, "shellscript");
    const modes: boolean[] = [];

    await runOn(
      document.uri,
      {
        kind: "linted",
        text: SCRIPT,
        results: [fixableResult(document.uri, UNQUOTED, '"$SHELL"')],
      },
      {
        confirm: async () => "preview",
        applyEdit: async (_edit, needsConfirmation) => {
          modes.push(needsConfirmation);
          return false;
        },
      },
    );

    assert.deepStrictEqual(modes, [true]);
  });

  // Regression: #2090 review. The preview has a checkbox per edit, so the two
  // quotes of one fix must not be separate edits.
  const PREVIEW_SCRIPT = "#!/bin/bash\necho $(echo $A) $B\n";
  const OUTER = new vscode.Range(1, 5, 1, 15);
  const NESTED = new vscode.Range(1, 12, 1, 14);
  const SEPARATE = new vscode.Range(1, 16, 1, 18);
  const previewCases: [string, vscode.Range[], [vscode.Range, string][]][] = [
    ["a fix with two edits as one", [SEPARATE], [[SEPARATE, '"$B"']]],
    [
      "two separate fixes as two",
      [SEPARATE, OUTER],
      [
        [OUTER, '"$(echo $A)"'],
        [SEPARATE, '"$B"'],
      ],
    ],
    [
      "a fix and the one nested in it as one",
      [NESTED, OUTER],
      [[OUTER, '"$(echo "$A")"']],
    ],
  ];
  for (const [name, quoted, expected] of previewCases) {
    test(`a preview shows ${name}`, async () => {
      const document = await openDocument(PREVIEW_SCRIPT, "shellscript");
      const previewed: [vscode.Range, string][] = [];

      await runOn(
        document.uri,
        {
          kind: "linted",
          text: PREVIEW_SCRIPT,
          results: quoted.map((range) => quotingResult(document.uri, range)),
        },
        {
          confirm: async () => "preview",
          applyEdit: async (edit) => {
            for (const { range, newText } of edit.get(document.uri)) {
              previewed.push([range, newText]);
            }
            return false;
          },
        },
      );

      assert.deepStrictEqual(previewed, expected);
    });
  }

  // The preview answers the same however many changes were ticked.
  const outcomeCases: ["apply" | "preview", boolean, string][] = [
    ["apply", true, "Fixed 1 issue in 1 file."],
    ["preview", true, "Applied the changes selected in the preview."],
    ["preview", false, "The fixes were not applied."],
  ];
  for (const [choice, applied, expected] of outcomeCases) {
    test(`a run reports after ${choice} answers ${applied}: ${expected}`, async () => {
      const document = await openDocument(SCRIPT, "shellscript");
      const messages: string[] = [];

      await runOn(
        document.uri,
        {
          kind: "linted",
          text: SCRIPT,
          results: [quotingResult(document.uri, UNQUOTED)],
        },
        {
          confirm: async () => choice,
          applyEdit: async () => applied,
          notify: async (message) => {
            messages.push(message);
            return undefined;
          },
        },
      );

      assert.deepStrictEqual(messages, [expected]);
    });
  }

  // Regression: #2090 review. Fixes made for old text land on the wrong text.
  test("a run leaves out a file edited after its lint and fixes the others", async () => {
    const edited = await openDocument(SCRIPT, "shellscript");
    const untouched = await openDocument(SCRIPT, "shellscript");
    const messages: string[] = [];

    await fixAllInWorkspace(
      {
        lintFile: async (uri) => ({
          kind: "linted",
          text: SCRIPT,
          results: [quotingResult(uri, UNQUOTED)],
        }),
        clearFile: () => undefined,
      },
      {
        findShellScripts: async () => [edited.uri, untouched.uri],
        confirm: async () => {
          await insertCommentLine(edited.uri);
          return "apply";
        },
        notify: async (message) => {
          messages.push(message);
          return undefined;
        },
      },
    );

    assert.strictEqual(
      edited.getText(),
      "#!/bin/bash\n# a comment line\necho $SHELL\n",
    );
    assert.strictEqual(untouched.getText(), '#!/bin/bash\necho "$SHELL"\n');
    assert.deepStrictEqual(messages, [
      "Fixed 1 issue in 1 file. Left out 1 file that changed after linting.",
    ]);
  });

  // Regression: #2090 review. The first file was checked before the later one
  // was reopened, so a change in between went unnoticed.
  test("a run leaves out a file edited while a later file is being reopened", async () => {
    const first = await openDocument(SCRIPT, "shellscript");
    const later = vscode.Uri.parse("fix-all-reopen:/later.sh");
    const editedFiles: string[] = [];
    const messages: string[] = [];
    // VS Code asks for the content when the run reopens the file.
    const provider = vscode.workspace.registerTextDocumentContentProvider(
      later.scheme,
      {
        provideTextDocumentContent: async () => {
          await insertCommentLine(first.uri);
          return SCRIPT;
        },
      },
    );

    try {
      await fixAllInWorkspace(
        {
          lintFile: async (uri) => ({
            kind: "linted",
            text: SCRIPT,
            results: [quotingResult(uri, UNQUOTED)],
          }),
          clearFile: () => undefined,
        },
        {
          findShellScripts: async () => [first.uri, later],
          confirm: async () => "apply",
          applyEdit: async (edit) => {
            editedFiles.push(...edit.entries().map(([uri]) => uri.toString()));
            return true;
          },
          notify: async (message) => {
            messages.push(message);
            return undefined;
          },
        },
      );
    } finally {
      provider.dispose();
    }

    assert.deepStrictEqual(editedFiles, [later.toString()]);
    assert.deepStrictEqual(messages, [
      "Fixed 1 issue in 1 file. Left out 1 file that changed after linting.",
    ]);
  });

  test("a run whose only fixable file is gone applies nothing and says so", async () => {
    const applied: boolean[] = [];
    const messages: string[] = [];

    await runOn(
      FILE,
      {
        kind: "linted",
        text: SCRIPT,
        results: [fixableResult(FILE, UNQUOTED, '"$SHELL"')],
      },
      {
        confirm: async () => "apply",
        applyEdit: async () => {
          applied.push(true);
          return true;
        },
        notify: async (message) => {
          messages.push(message);
          return undefined;
        },
      },
    );

    assert.deepStrictEqual(applied, []);
    assert.deepStrictEqual(messages, [
      "Nothing was fixed. Left out 1 file that changed after linting.",
    ]);
  });

  test("a run applies nothing and says nothing when the dialog is cancelled", async () => {
    const applied: boolean[] = [];
    const messages: string[] = [];

    await runOn(
      FILE,
      {
        kind: "linted",
        text: SCRIPT,
        results: [fixableResult(FILE, UNQUOTED, '"$SHELL"')],
      },
      {
        confirm: async () => undefined,
        applyEdit: async () => {
          applied.push(true);
          return true;
        },
        notify: async (message) => {
          messages.push(message);
          return undefined;
        },
      },
    );

    assert.deepStrictEqual(applied, []);
    assert.deepStrictEqual(messages, []);
  });

  // The conflict rule has its own tests in fix-all.test.ts; these check that
  // the counts follow it.
  const overlapCases: [string, vscode.Range, number][] = [
    ["partly overlaps the kept range", new vscode.Range(1, 0, 1, 20), 1],
    ["is on another line", new vscode.Range(2, 5, 2, 11), 2],
  ];
  for (const [name, range, expectedIssues] of overlapCases) {
    test(`a run counts a second fix as ${expectedIssues === 1 ? "dropped" : "kept"} when it ${name}`, async () => {
      const issues: number[] = [];

      await runOn(
        FILE,
        {
          kind: "linted",
          text: SCRIPT,
          results: [
            fixableResult(FILE, UNQUOTED, '"$SHELL"'),
            fixableResult(FILE, range, "ok"),
          ],
        },
        {
          confirm: async (totals) => {
            issues.push(totals.fixedIssues);
            return undefined;
          },
        },
      );

      assert.deepStrictEqual(issues, [expectedIssues]);
    });
  }

  // A run with nothing to apply reports only what it skipped or left unfixed.
  const nothingToApplyCases: [string, FileLint, string][] = [
    [
      "a linted file with no quick fix",
      { kind: "linted", text: SCRIPT, results: [unfixableResult(UNQUOTED)] },
      "No auto-fixable issues were found.",
    ],
    [
      "a file that is not a shell script",
      { kind: "notShell" },
      "No auto-fixable issues were found.",
    ],
    [
      "a file skipped by configuration",
      { kind: "skipped" },
      "No auto-fixable issues were found. Skipped 1 file by configuration.",
    ],
    [
      "a file with quick fixes off",
      { kind: "quickFixOff" },
      "No auto-fixable issues were found. Quick fixes are disabled for 1 file.",
    ],
  ];
  for (const [name, lint, expected] of nothingToApplyCases) {
    test(`a run on ${name} reports: ${expected}`, async () => {
      const messages: string[] = [];

      await runOn(FILE, lint, {
        notify: async (message) => {
          messages.push(message);
          return undefined;
        },
      });

      assert.deepStrictEqual(messages, [expected]);
    });
  }

  test("a run that fails every file says nothing was fixed, with the reason", async () => {
    const messages: string[] = [];

    await runOn(
      FILE,
      { kind: "failed", reason: "toolNotFound" },
      {
        notify: async (message) => {
          messages.push(message);
          return undefined;
        },
      },
    );

    assert.deepStrictEqual(messages, [
      "Nothing was fixed. 1 file could not be linted. ShellCheck was not found. Check shellcheck.executablePath.",
    ]);
  });

  // Regression: #2090 review. Only open documents on disk were covered, which
  // left out those of a virtual workspace.
  test("a run covers an open document of a workspace folder that is not on disk", async () => {
    const { uri } = await openDocument(SCRIPT, "shellscript");
    const linted: string[] = [];
    const { getWorkspaceFolder } = vscode.workspace;
    // This suite has no folder open, so the document's folder is made up.
    Object.assign(vscode.workspace, {
      getWorkspaceFolder: (candidate: vscode.Uri) =>
        candidate.toString() === uri.toString()
          ? { uri: vscode.Uri.joinPath(uri, ".."), name: "virtual", index: 0 }
          : undefined,
    });

    try {
      await fixAllInWorkspace(
        {
          lintFile: async (candidate) => {
            linted.push(candidate.toString());
            return { kind: "skipped" };
          },
          clearFile: () => undefined,
        },
        { notify: async () => undefined },
      );
    } finally {
      Object.assign(vscode.workspace, { getWorkspaceFolder });
    }

    assert.deepStrictEqual(linted, [uri.toString()]);
  });

  test("a run clears a file no editor shows and keeps one that is shown", async () => {
    const shown = await openDocument(SCRIPT, "shellscript");
    const notShown = await vscode.workspace.openTextDocument({
      language: "shellscript",
      content: SCRIPT,
    });
    const cleared: vscode.Uri[] = [];

    await runOn(
      shown.uri,
      { kind: "linted", text: SCRIPT, results: [] },
      {
        findShellScripts: async () => [shown.uri, notShown.uri],
      },
      cleared,
    );

    assert.deepStrictEqual(
      cleared.map((uri) => uri.toString()),
      [notShown.uri.toString()],
    );
  });

  test("a progress cancel clears every file already linted and changes nothing", async () => {
    // Explicit untitled paths keep the hidden files clear of the auto-numbered
    // Untitled-N names that earlier suites may have shown and left as tabs.
    const shown = await openDocument(SCRIPT, "shellscript");
    const first = await vscode.workspace.openTextDocument(
      vscode.Uri.parse("untitled:/fix-all-cancel-first"),
    );
    const second = await vscode.workspace.openTextDocument(
      vscode.Uri.parse("untitled:/fix-all-cancel-second"),
    );
    const source = new vscode.CancellationTokenSource();
    const cleared: string[] = [];
    const applied: boolean[] = [];
    const messages: string[] = [];
    let started = 0;
    let releaseLints!: () => void;
    const lintsReleased = new Promise<void>((resolve) => {
      releaseLints = resolve;
    });
    let startedBoth!: () => void;
    const bothStarted = new Promise<void>((resolve) => {
      startedBoth = resolve;
    });

    const run = fixAllInWorkspace(
      {
        lintFile: async (uri): Promise<FileLint> => {
          // Hold the started lints until the test has cancelled, so which
          // files are in flight does not depend on worker scheduling.
          started++;
          if (started === 2) {
            startedBoth();
          }
          await lintsReleased;
          return {
            kind: "linted",
            text: SCRIPT,
            results: [fixableResult(uri, UNQUOTED, '"$SHELL"')],
          };
        },
        clearFile: (uri) => cleared.push(uri.toString()),
      },
      {
        findShellScripts: async () => [first.uri, second.uri, shown.uri],
        withProgress: async (task) =>
          await task({ report: () => undefined }, source.token),
        confirm: async () => {
          applied.push(false);
          return "apply";
        },
        applyEdit: async () => {
          applied.push(true);
          return true;
        },
        notify: async (message) => {
          messages.push(message);
          return undefined;
        },
      },
    );

    await bothStarted;
    source.cancel();
    releaseLints();
    await run;

    assert.deepStrictEqual(
      cleared.sort(),
      [first.uri.toString(), second.uri.toString()].sort(),
    );
    assert.deepStrictEqual(applied, []);
    assert.deepStrictEqual(messages, [
      "Fixing was cancelled. No file was changed.",
    ]);
    assert.strictEqual(shown.getText(), SCRIPT);
  });
});
