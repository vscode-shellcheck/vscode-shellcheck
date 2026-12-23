import assert from "node:assert";
import path from "node:path";
import * as vscode from "vscode";
import {
  closeAllEditors,
  openDocument,
  resetRuntime,
  RUNTIMES,
  setRuntime,
  updateShellCheckSetting,
  waitForDiagnostics,
} from "./helpers.js";

function hasUnusedVariable(diagnostics: readonly vscode.Diagnostic[]) {
  return diagnostics.some(
    (diagnostic) =>
      typeof diagnostic.code === "object" && diagnostic.code.value === "SC2034",
  );
}

function waitForNoDiagnostics(document: vscode.TextDocument) {
  return waitForDiagnostics(document, 5000, (items) => items.length === 0, {
    acceptCurrent: true,
  });
}

/**
 * Lints a fresh document and waits for its findings. Triggered after the
 * document under test, so by then any lint still pending for that document
 * would have published too.
 */
async function lintSentinel() {
  const sentinel = await openDocument("#!/bin/bash\ny=1", "shellscript");
  await waitForDiagnostics(sentinel, 5000, hasUnusedVariable, {
    acceptCurrent: true,
  });
}

for (const runtime of RUNTIMES) {
  suite(`Shellcheck extension (${runtime} runtime)`, () => {
    suiteSetup(async () => {
      await setRuntime(runtime);
    });

    suiteTeardown(async () => {
      await resetRuntime();
    });

    teardown(async () => {
      await closeAllEditors();
      await updateShellCheckSetting("ignorePatterns", undefined);
    });

    test("Extension should be activated on shell script files", async () => {
      const ext = vscode.extensions.getExtension("timonwong.shellcheck")!;
      const document = await openDocument("#!/bin/bash\nx=1", "shellscript");
      const diagnostics = await waitForDiagnostics(
        document,
        5000,
        (items) =>
          items.some(
            (diagnostic) =>
              typeof diagnostic.code === "object" &&
              diagnostic.code.value === "SC2034",
          ),
        { acceptCurrent: true },
      );

      assert.strictEqual(ext.isActive, true, "Extension should be activated");
      assert.strictEqual(diagnostics.length, 1);
      assert.strictEqual(typeof diagnostics[0].code, "object");
      const code = diagnostics[0].code as {
        value: string;
        target: vscode.Uri;
      };
      assert.strictEqual(code.value, "SC2034");
      assert.strictEqual(
        code.target.toString(),
        "https://www.shellcheck.net/wiki/SC2034",
      );
    });

    test("Extension should be activated on bats files", async () => {
      const ext = vscode.extensions.getExtension("timonwong.shellcheck")!;
      const document = await openDocument("#!/usr/bin/env bats\nx=1", "bats");
      const diagnostics = await waitForDiagnostics(
        document,
        5000,
        (items) =>
          items.some(
            (diagnostic) =>
              typeof diagnostic.code === "object" &&
              diagnostic.code.value === "SC2034",
          ),
        { acceptCurrent: true },
      );

      assert.strictEqual(ext.isActive, true, "Extension should be activated");
      assert.strictEqual(diagnostics.length, 1);
      assert.strictEqual(typeof diagnostics[0].code, "object");
      const code = diagnostics[0].code as {
        value: string;
        target: vscode.Uri;
      };
      assert.strictEqual(code.value, "SC2034");
      assert.strictEqual(
        code.target.toString(),
        "https://www.shellcheck.net/wiki/SC2034",
      );
    });

    test("the file disable quick fix silences the rule", async () => {
      const document = await openDocument("#!/bin/bash\nx=1\n", "shellscript");
      const diagnostics = await waitForDiagnostics(
        document,
        5000,
        hasUnusedVariable,
        { acceptCurrent: true },
      );
      const actions = await vscode.commands.executeCommand<vscode.CodeAction[]>(
        "vscode.executeCodeActionProvider",
        document.uri,
        diagnostics[0].range,
      );
      const command = actions.find((action) =>
        action.title.endsWith("Disable SC2034 for this file"),
      )?.command;
      assert.ok(command, "The file disable quick fix should be offered");

      await vscode.commands.executeCommand(
        command.command,
        ...(command.arguments ?? []),
      );

      assert.strictEqual(
        document.getText(),
        "#!/bin/bash\n# shellcheck disable=SC2034\nx=1\n",
      );
      await waitForNoDiagnostics(document);
    });

    test("clears diagnostics when the document starts matching ignorePatterns", async () => {
      const document = await openDocument("#!/bin/bash\nx=1", "shellscript");
      await waitForDiagnostics(document, 5000, hasUnusedVariable, {
        acceptCurrent: true,
      });

      await updateShellCheckSetting("ignorePatterns", {
        [`**/${path.basename(document.fileName)}`]: true,
      });
      await waitForNoDiagnostics(document);
      await lintSentinel();

      assert.deepStrictEqual(vscode.languages.getDiagnostics(document.uri), []);
    });

    test("clears diagnostics when the document is no longer a shell script", async () => {
      const document = await openDocument("#!/bin/bash\nx=1", "shellscript");
      await waitForDiagnostics(document, 5000, hasUnusedVariable, {
        acceptCurrent: true,
      });

      await vscode.languages.setTextDocumentLanguage(document, "plaintext");
      await waitForNoDiagnostics(document);
      await lintSentinel();

      assert.deepStrictEqual(vscode.languages.getDiagnostics(document.uri), []);
    });
  });
}

suite("Disable directives", () => {
  teardown(async () => {
    await closeAllEditors();
  });

  async function useCrlf(document: vscode.TextDocument) {
    const editor = await vscode.window.showTextDocument(document);
    await editor.edit((builder) => {
      builder.setEndOfLine(vscode.EndOfLine.CRLF);
    });
  }

  const fileCases = [
    {
      name: "after the shebang",
      content: "#!/bin/bash\nx=1\n",
      expected: "#!/bin/bash\n# shellcheck disable=SC2034\nx=1\n",
    },
    {
      name: "at the top when there is no shebang",
      content: "x=1\n",
      expected: "# shellcheck disable=SC2034\nx=1\n",
    },
    {
      name: "on a new line when the shebang is the whole file",
      content: "#!/bin/bash",
      expected: "#!/bin/bash\n# shellcheck disable=SC2034\n",
    },
    {
      name: "with CRLF when the file uses it",
      content: "x=1\n",
      crlf: true,
      expected: "# shellcheck disable=SC2034\r\nx=1\r\n",
    },
  ];

  for (const { name, content, crlf, expected } of fileCases) {
    test(`disabling a rule for the file inserts the directive ${name}`, async () => {
      const document = await openDocument(content, "shellscript");
      if (crlf) {
        await useCrlf(document);
      }

      await vscode.commands.executeCommand(
        "shellcheck.disableCheckForFile",
        document,
        "SC2034",
      );

      assert.strictEqual(document.getText(), expected);
    });
  }

  test("disabling a rule for a line inserts the directive with CRLF when the file uses it", async () => {
    const document = await openDocument("  x=1\n", "shellscript");
    await useCrlf(document);

    await vscode.commands.executeCommand(
      "shellcheck.disableCheckForLine",
      document,
      "SC2034",
      new vscode.Range(0, 0, 0, 5),
    );

    assert.strictEqual(
      document.getText(),
      "  # shellcheck disable=SC2034\r\n  x=1\r\n",
    );
  });
});

suite("Shellcheck extension (wasm runtime, closed documents)", function () {
  // One lint at a time, and the first document is deliberately slow so that
  // the closed one is still waiting behind it.
  this.timeout(60000);

  suiteSetup(async () => {
    await updateShellCheckSetting("maxConcurrentRuns", 1);
    await setRuntime("wasm");
  });

  suiteTeardown(async () => {
    await resetRuntime();
    await updateShellCheckSetting("maxConcurrentRuns", undefined);
  });

  teardown(async () => {
    await closeAllEditors();
  });

  test("a document closed before its lint completes keeps no diagnostics", async () => {
    await openDocument(
      `#!/bin/bash\n${"foo=$(ls); echo $foo\n".repeat(1000)}`,
      "shellscript",
    );
    const closed = await openDocument("#!/bin/bash\nx=1", "shellscript");
    const gone = new Promise<void>((resolve) => {
      const disposable = vscode.workspace.onDidCloseTextDocument((document) => {
        if (document === closed) {
          disposable.dispose();
          resolve();
        }
      });
    });
    await vscode.commands.executeCommand(
      "workbench.action.revertAndCloseActiveEditor",
    );
    await gone;

    // Not shown, so it is not the active editor's and is linted strictly
    // after the closed document: once it has diagnostics, the runner has
    // been through the closed document too.
    const last = await vscode.workspace.openTextDocument({
      language: "shellscript",
      content: "#!/bin/bash\ny=1",
    });
    await waitForDiagnostics(last, 55000);

    assert.deepStrictEqual(vscode.languages.getDiagnostics(closed.uri), []);
  });
});
