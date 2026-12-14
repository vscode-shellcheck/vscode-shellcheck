import assert from "node:assert";
import * as vscode from "vscode";
import { FixAllProvider } from "../src/fix-all.js";
import type { ParseResult } from "../src/parser.js";
import {
  closeAllEditors,
  openDocument,
  resetRuntime,
  RUNTIMES,
  setRuntime,
  waitForDiagnostics,
  waitForText,
} from "./helpers.js";

/**
 * The lint started when the document was opened, empty, may report after the
 * content is in, so only a result that has the script's findings will do.
 */
function hasSC2086(diagnostics: readonly vscode.Diagnostic[]): boolean {
  return diagnostics.some(
    ({ code }) => typeof code === "object" && code.value === "SC2086",
  );
}

for (const runtime of RUNTIMES) {
  suite(`Fix all (${runtime} runtime)`, () => {
    suiteSetup(async () => {
      await setRuntime(runtime);
    });

    suiteTeardown(async () => {
      await resetRuntime();
    });

    teardown(async () => {
      await closeAllEditors();
    });

    test("Extension should fix issues automatically on demand", async function () {
      const document = await openDocument(
        `#!/bin/bash
echo $SHELL
echo $SHELL
eval \`uname -r\`
`,
        "shellscript",
      );
      await waitForDiagnostics(document, undefined, hasSC2086, {
        acceptCurrent: true,
      });

      const textPromise = waitForText(document);
      await vscode.commands.executeCommand("editor.action.fixAll");
      const text = await textPromise;

      assert.strictEqual(
        text,
        `#!/bin/bash
echo "$SHELL"
echo "$SHELL"
eval $(uname -r)
`,
      );
    });

    test("Extension should fix only one issue in a same range", async function () {
      const document = await openDocument(
        `#!/bin/bash
# shellcheck enable=require-variable-braces
echo $SHELL
echo $SHELL
eval \`uname -r\`
`,
        "shellscript",
      );
      await waitForDiagnostics(document, undefined, hasSC2086, {
        acceptCurrent: true,
      });

      const textPromise = waitForText(document);
      await vscode.commands.executeCommand("editor.action.fixAll");
      const text = await textPromise;

      assert.strictEqual(
        text,
        `#!/bin/bash
# shellcheck enable=require-variable-braces
echo "$SHELL"
echo "$SHELL"
eval $(uname -r)
`,
      );
    });
  });
}

/** A quick fix that replaces `range` with `newText`, as the parser builds one. */
function makeFix(
  document: vscode.TextDocument,
  range: vscode.Range,
  newText: string,
): ParseResult {
  const codeAction = new vscode.CodeAction(
    "Fix",
    vscode.CodeActionKind.QuickFix,
  );
  codeAction.edit = new vscode.WorkspaceEdit();
  codeAction.edit.set(document.uri, [vscode.TextEdit.replace(range, newText)]);
  return {
    diagnostic: new vscode.Diagnostic(range, "issue"),
    codeAction,
  };
}

/** Runs Fix all over the fixes and returns the replacement texts it kept. */
function fixAllTexts(
  document: vscode.TextDocument,
  fixes: readonly ParseResult[],
): string[] {
  const provider = new FixAllProvider(() => fixes);
  const [fixAll] = provider.provideCodeActions(
    document,
    new vscode.Range(0, 0, 0, 0),
    {
      only: FixAllProvider.fixAllCodeActionKind,
      triggerKind: vscode.CodeActionTriggerKind.Invoke,
      diagnostics: [],
    },
    new vscode.CancellationTokenSource().token,
  );
  assert.ok(fixAll?.edit, "expected a Fix all action with an edit");
  return (fixAll.edit.get(document.uri) ?? []).map((edit) => edit.newText);
}

suite("Fix all overlap", () => {
  teardown(async () => {
    await closeAllEditors();
  });

  test("Fix all skips a fix that partly overlaps an earlier fix", async () => {
    const document = await openDocument("echo $SHELL $HOME\n", "shellscript");
    const first = makeFix(document, new vscode.Range(0, 5, 0, 11), "A");
    const partlyOverlapping = makeFix(
      document,
      new vscode.Range(0, 0, 0, 20),
      "B",
    );

    const texts = fixAllTexts(document, [first, partlyOverlapping]);

    assert.deepStrictEqual(texts, ["A"]);
  });

  test("Fix all keeps fixes whose ranges only touch", async () => {
    const document = await openDocument("echo $SHELL $HOME\n", "shellscript");
    const first = makeFix(document, new vscode.Range(0, 0, 0, 5), "A");
    const touching = makeFix(document, new vscode.Range(0, 5, 0, 10), "B");

    const texts = fixAllTexts(document, [first, touching]);

    assert.deepStrictEqual(texts, ["A", "B"]);
  });

  test("Fix all skips an insertion inside an earlier fix", async () => {
    const document = await openDocument("echo $SHELL $HOME\n", "shellscript");
    const first = makeFix(document, new vscode.Range(0, 5, 0, 11), "A");
    const insertion = makeFix(document, new vscode.Range(0, 8, 0, 8), "B");

    const texts = fixAllTexts(document, [first, insertion]);

    assert.deepStrictEqual(texts, ["A"]);
  });

  test("Fix all skips an insertion at the same point as an earlier insertion", async () => {
    const document = await openDocument("echo $SHELL $HOME\n", "shellscript");
    const first = makeFix(document, new vscode.Range(0, 5, 0, 5), "A");
    const insertion = makeFix(document, new vscode.Range(0, 5, 0, 5), "B");

    const texts = fixAllTexts(document, [first, insertion]);

    assert.deepStrictEqual(texts, ["A"]);
  });

  test("Fix all keeps an insertion at the edge of an earlier fix", async () => {
    const document = await openDocument("echo $SHELL $HOME\n", "shellscript");
    const first = makeFix(document, new vscode.Range(0, 5, 0, 11), "A");
    const insertion = makeFix(document, new vscode.Range(0, 11, 0, 11), "B");

    const texts = fixAllTexts(document, [first, insertion]);

    assert.deepStrictEqual(texts, ["A", "B"]);
  });
});
