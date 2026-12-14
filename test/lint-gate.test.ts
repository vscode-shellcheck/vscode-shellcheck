import assert from "node:assert";
import * as vscode from "vscode";
import {
  isLintedDocument,
  LintVerdict,
  lintVerdict,
} from "../src/lint-gate.js";
import { getWorkspaceSettings } from "../src/settings.js";
import { getWorkspaceFolderPath } from "../src/utils/path.js";
import { closeAllEditors, resetRuntime, setRuntime } from "./helpers.js";

/** The languages the provider lints, as its document selector holds them. */
const LINTED_LANGUAGES: vscode.DocumentSelector = ["shellscript", "bats"];

/** The wasm runtime never reads the extension context, so a wasm run needs none. */
const NO_CONTEXT = {} as vscode.ExtensionContext;

interface GateOptions {
  toolOk?: boolean;
  /** A file scheme the settings ignore, as `shellcheck.ignoreFileSchemes` would. */
  ignoredScheme?: string;
}

/** The verdict for a fixture, with the settings its folder gives it. */
async function verdictOf(
  relativePath: string,
  { toolOk = true, ignoredScheme }: GateOptions = {},
): Promise<LintVerdict> {
  const document = await vscode.workspace.openTextDocument(
    vscode.Uri.joinPath(vscode.workspace.workspaceFile!, "..", relativePath),
  );
  const settings = await getWorkspaceSettings(NO_CONTEXT, document);
  if (ignoredScheme) {
    settings.ignoreFileSchemes.add(ignoredScheme);
  }
  return lintVerdict(document, settings, {
    folderPath: getWorkspaceFolderPath(document.uri, false),
    toolOk,
  });
}

const cases: [string, string, GateOptions, LintVerdict][] = [
  ["a script in a folder with no gate settings", "app/fixable.sh", {}, "lint"],
  ["a file matched by ignorePatterns", "app/ignored/ignored.sh", {}, "ignored"],
  [
    "a file in a folder with shellcheck.enable set to false",
    "off/disabled.sh",
    {},
    "disabled",
  ],
  [
    "a file whose scheme is ignored",
    "app/fixable.sh",
    { ignoredScheme: "file" },
    "ignoredScheme",
  ],
  [
    "a file in a disabled folder when the tool failed",
    "off/disabled.sh",
    { toolOk: false },
    "toolFailed",
  ],
];

suite("Lint gate verdicts", () => {
  suiteSetup(async () => {
    await setRuntime("wasm");
  });

  suiteTeardown(async () => {
    await resetRuntime();
  });

  teardown(async () => {
    await closeAllEditors();
  });

  for (const [condition, relativePath, options, expected] of cases) {
    test(`lintVerdict returns "${expected}" for ${condition}`, async () => {
      assert.strictEqual(await verdictOf(relativePath, options), expected);
    });
  }

  test("isLintedDocument returns false for a file that is not a shell script", async () => {
    const document = await vscode.workspace.openTextDocument(
      vscode.Uri.joinPath(
        vscode.workspace.workspaceFile!,
        "..",
        "app/notes.md",
      ),
    );
    assert.strictEqual(isLintedDocument(document, LINTED_LANGUAGES), false);
  });
});
