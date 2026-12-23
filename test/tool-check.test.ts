import assert from "node:assert";
import { parse as parseSemVer } from "semver";
import * as vscode from "vscode";
import shellcheck from "../src/shellcheck-version.json" with { type: "json" };
import {
  parseToolVersion,
  tryPromptForUpdatingTool,
} from "../src/utils/tool-check.js";

/** Returns the notifications the update check shows for a ShellCheck version. */
function updatePromptsFor(version: string): string[] {
  const { showInformationMessage } = vscode.window;
  const messages: string[] = [];
  Object.assign(vscode.window, {
    showInformationMessage: async (message: string) => {
      messages.push(message);
      return undefined;
    },
  });
  try {
    tryPromptForUpdatingTool(parseSemVer(version)!);
    return messages;
  } finally {
    Object.assign(vscode.window, { showInformationMessage });
  }
}

suite("Tool Check Utils", () => {
  test("parseToolVersion should work", async () => {
    const stdout = `ShellCheck - shell script analysis tool
version: 0.9.0
license: GNU General Public License, version 3
website: https://www.shellcheck.net
`;

    const version = parseToolVersion(stdout);
    assert.strictEqual(version.format(), "0.9.0");
  });

  test("parseToolVersion should throw on invalid input", async () => {
    const stdout = `ShellCheck - shell script analysis tool
version: 0.8.a
`;

    assert.throws(
      () => parseToolVersion(stdout),
      "Unexpected response from ShellCheck",
    );
  });

  test("tryPromptForUpdatingTool recommends the bundled version to an older ShellCheck", () => {
    const messages = updatePromptsFor("0.0.1");

    assert.strictEqual(messages.length, 1);
    assert.ok(
      messages[0].includes(
        `you got v0.0.1, v${shellcheck.version} or newer is recommended`,
      ),
      messages[0],
    );
  });

  test("tryPromptForUpdatingTool stays silent for the bundled version", () => {
    const messages = updatePromptsFor(shellcheck.version);

    assert.deepStrictEqual(messages, []);
  });
});
