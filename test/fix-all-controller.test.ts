import assert from "node:assert";
import * as vscode from "vscode";
import { DocumentLinter, FixAllController } from "../src/fix-all-controller.js";
import type { LintJudgement, LintRun } from "../src/linter.js";
import { closeAllEditors, openDocument } from "./helpers.js";

const SCRIPT = "#!/bin/bash\necho $SHELL\n";
const CLEAN_RUN: LintRun = { text: SCRIPT, results: [], exitCode: 0 };

/** A linter whose lints stay unfinished until `finishLint`, recording its calls. */
class FakeLinter implements DocumentLinter {
  public readonly linted: string[] = [];
  public readonly triggered: vscode.TextDocument[] = [];
  public readonly clearedUris: string[] = [];
  public finishLint: () => void = () => undefined;
  private reportStart: () => void = () => undefined;
  /** Resolves once the first lint is running. */
  public readonly lintStarted = new Promise<void>((resolve) => {
    this.reportStart = resolve;
  });
  private readonly finished = new Promise<void>((resolve) => {
    this.finishLint = resolve;
  });

  public async judge(): Promise<LintJudgement> {
    return {
      settings: { enabled: true, enableQuickFix: true },
      verdict: "lint",
    } as LintJudgement;
  }

  public async runLint(document: vscode.TextDocument): Promise<LintRun> {
    this.linted.push(document.uri.toString());
    this.reportStart();
    await this.finished;
    return CLEAN_RUN;
  }

  public async triggerLint(document: vscode.TextDocument): Promise<void> {
    this.triggered.push(document);
  }

  public clearResults(uri: vscode.Uri): void {
    this.clearedUris.push(uri.toString());
  }
}

suite("Fix all controller", () => {
  let linter: FakeLinter;
  let controller: FixAllController;

  setup(() => {
    linter = new FakeLinter();
    controller = new FixAllController(linter);
  });

  teardown(async () => {
    controller.dispose();
    await closeAllEditors();
  });

  /** Runs the fix-all over one file, and collects what it reports. */
  async function runOver(uri: vscode.Uri): Promise<string[]> {
    const messages: string[] = [];
    await controller.run({
      findShellScripts: async () => [uri],
      notify: async (message) => {
        messages.push(message);
        return undefined;
      },
    });
    return messages;
  }

  /** A script that is open, but that no editor shows. */
  async function openHidden(): Promise<vscode.TextDocument> {
    return await vscode.workspace.openTextDocument({
      language: "shellscript",
      content: SCRIPT,
    });
  }

  test("a document closed and reopened during its lint is linted once the lint ends", async () => {
    const document = await openDocument(SCRIPT, "shellscript");
    // VS Code gives a reopened file a new document object.
    const reopened = { uri: document.uri, isClosed: false };
    const run = runOver(document.uri);
    await linter.lintStarted;

    const admitted = controller.admitLint(reopened as vscode.TextDocument);
    const triggeredMeanwhile = linter.triggered.length;
    linter.finishLint();
    await run;

    assert.strictEqual(admitted, false);
    assert.strictEqual(triggeredMeanwhile, 0);
    assert.deepStrictEqual(linter.triggered, [reopened]);
  });

  test("a cleared file reopened without an editor stays cleared until an editor shows it", async () => {
    const document = await openHidden();
    linter.finishLint();
    await runOver(document.uri);

    const admittedHidden = controller.admitLint(document);
    await vscode.window.showTextDocument(document);
    const admittedShown = controller.admitLint(document);

    assert.deepStrictEqual(linter.clearedUris, [document.uri.toString()]);
    assert.strictEqual(admittedHidden, false);
    assert.strictEqual(admittedShown, true);
  });

  test("a second run shares the lint the first one has going", async () => {
    const document = await openDocument(SCRIPT, "shellscript");
    const first = runOver(document.uri);
    await linter.lintStarted;

    const second = runOver(document.uri);
    linter.finishLint();
    const reports = await Promise.all([first, second]);

    assert.deepStrictEqual(linter.linted, [document.uri.toString()]);
    const expected = ["No auto-fixable issues were found."];
    assert.deepStrictEqual(reports, [expected, expected]);
  });
});
