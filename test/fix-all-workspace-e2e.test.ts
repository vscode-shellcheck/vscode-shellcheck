import assert from "node:assert";
import * as vscode from "vscode";
import {
  closeAllEditors,
  resetRuntime,
  RUNTIMES,
  setRuntime,
  updateShellCheckSetting,
  waitForDiagnostics,
} from "./helpers.js";

const COMMAND = "shellcheck.fixAllInWorkspace";

/** Stands in for the modal dialog and the notifications, and records them. */
interface Stubbed {
  messages: string[];
  restore(): void;
}

/**
 * Lets the command run its real lint and apply. The dialog answers Apply, and
 * the notifications are recorded rather than shown.
 */
function stubWindow(): Stubbed {
  const { showInformationMessage, showErrorMessage } = vscode.window;
  const messages: string[] = [];
  Object.assign(vscode.window, {
    showInformationMessage: async (message: string, ...items: unknown[]) => {
      messages.push(message);
      return items.includes("Apply") ? "Apply" : undefined;
    },
    showErrorMessage: async () => undefined,
  });
  return {
    messages,
    restore: () =>
      Object.assign(vscode.window, {
        showInformationMessage,
        showErrorMessage,
      }),
  };
}

function fixtureUri(relativePath: string): vscode.Uri {
  return vscode.Uri.joinPath(
    vscode.workspace.workspaceFile!,
    "..",
    relativePath,
  );
}

async function textOf(relativePath: string): Promise<string> {
  return (
    await vscode.workspace.openTextDocument(fixtureUri(relativePath))
  ).getText();
}

/** Opens a script without an editor, so only the run's own lint covers it. */
async function openHidden(relativePath: string): Promise<vscode.TextDocument> {
  return await vscode.workspace.openTextDocument(fixtureUri(relativePath));
}

async function openShown(relativePath: string): Promise<vscode.TextDocument> {
  const document = await openHidden(relativePath);
  await vscode.window.showTextDocument(document);
  return document;
}

const UNCHANGED = "#!/bin/bash\necho $SHELL\n";
const FIXED = '#!/bin/bash\necho "$SHELL"\n';

function hasCode(
  code: string,
): (diagnostics: readonly vscode.Diagnostic[]) => boolean {
  return (diagnostics) =>
    diagnostics.some(
      ({ code: value }) => typeof value === "object" && value.value === code,
    );
}

/** Resolves on the next diagnostics change for `uri`. */
function nextDiagnosticsChange(uri: vscode.Uri): Promise<void> {
  return new Promise((resolve) => {
    const subscription = vscode.languages.onDidChangeDiagnostics((event) => {
      if (event.uris.some((changed) => changed.toString() === uri.toString())) {
        subscription.dispose();
        resolve();
      }
    });
  });
}

suite("Fix all in workspace command", () => {
  let stub: Stubbed;

  suiteSetup(async () => {
    await setRuntime("wasm");
  });

  suiteTeardown(async () => {
    await resetRuntime();
  });

  setup(() => {
    stub = stubWindow();
  });

  teardown(async () => {
    stub.restore();
    await closeAllEditors();
  });

  test("the command fixes the fixable script, clears the scripts no editor shows, and keeps the one an editor shows", async () => {
    const fixable = await openHidden("app/fixable.sh");
    const unfixable = await openHidden("app/unfixable.sh");
    const shown = await openShown("app/shown.sh");
    // Each script must have findings before the run, or an empty result after
    // it proves nothing.
    await waitForDiagnostics(fixable, undefined, hasCode("SC2086"), {
      acceptCurrent: true,
    });
    await waitForDiagnostics(unfixable, undefined, hasCode("SC2034"), {
      acceptCurrent: true,
    });
    await waitForDiagnostics(shown, undefined, hasCode("SC2034"), {
      acceptCurrent: true,
    });

    await vscode.commands.executeCommand(COMMAND);

    assert.strictEqual(await textOf("app/fixable.sh"), FIXED);
    for (const untouched of [
      "app/ignored/ignored.sh",
      "off/disabled.sh",
      "codes/excluded.sh",
      "rc/rc-disabled.sh",
    ]) {
      assert.strictEqual(await textOf(untouched), UNCHANGED, untouched);
    }
    assert.deepStrictEqual(vscode.languages.getDiagnostics(fixable.uri), []);
    assert.deepStrictEqual(vscode.languages.getDiagnostics(unfixable.uri), []);
    assert.ok(vscode.languages.getDiagnostics(shown.uri).length > 0);
    // Two scripts are skipped by configuration: the ignored one and the disabled one.
    assert.strictEqual(
      stub.messages.at(-1),
      "Fixed 1 issue in 1 file. Skipped 2 files by configuration.",
    );

    // A configuration change lints every open script again. The shown one
    // republishes; the cleared one must not come back.
    const republished = nextDiagnosticsChange(shown.uri);
    await updateShellCheckSetting("customArgs", ["-x"]);
    await republished;
    await updateShellCheckSetting("customArgs", undefined);
    assert.deepStrictEqual(vscode.languages.getDiagnostics(unfixable.uri), []);
  });

  test("the command counts a missing ShellCheck as failed with its reason", async () => {
    await setRuntime("native");
    await updateShellCheckSetting(
      "executablePath",
      "/nonexistent/shellcheck-for-tests",
    );
    try {
      await vscode.commands.executeCommand(COMMAND);
    } finally {
      await updateShellCheckSetting("executablePath", undefined);
      await setRuntime("wasm");
    }

    const summary = stub.messages.at(-1) ?? "";
    assert.ok(summary.startsWith("Nothing was fixed."), summary);
    assert.ok(summary.includes("could not be linted."), summary);
    // On Windows, execa runs a program it cannot find through cmd.exe, so the
    // failure does not say that the program is missing.
    const reason =
      process.platform === "win32"
        ? "ShellCheck did not run."
        : "ShellCheck was not found.";
    assert.ok(summary.includes(reason), summary);
  });

  // Regression: #2090 review. Nothing probes the tool while ShellCheck is off,
  // which must not read as a tool that failed.
  test("the command skips every script when ShellCheck is turned off", async () => {
    await updateShellCheckSetting("enable", false);
    try {
      await vscode.commands.executeCommand(COMMAND);
    } finally {
      await updateShellCheckSetting("enable", undefined);
    }

    const summary = stub.messages.at(-1) ?? "";
    assert.match(
      summary,
      /^No auto-fixable issues were found\. Skipped \d+ files by configuration\.$/,
    );
  });

  for (const runtime of RUNTIMES) {
    // Regression: #2090 review. An error exit leaves stdout empty, as a clean
    // file does.
    test(`the command counts an error exit as failed (${runtime} runtime)`, async () => {
      await setRuntime(runtime);
      await updateShellCheckSetting("customArgs", ["--no-such-option"]);
      try {
        await vscode.commands.executeCommand(COMMAND);
      } finally {
        await updateShellCheckSetting("customArgs", undefined);
        await setRuntime("wasm");
      }

      const summary = stub.messages.at(-1) ?? "";
      assert.ok(summary.startsWith("Nothing was fixed."), summary);
      assert.ok(summary.includes("ShellCheck exited with an error."), summary);
    });
  }
});
