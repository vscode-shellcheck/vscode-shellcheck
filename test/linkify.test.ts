import assert from "node:assert";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as vscode from "vscode";
import { LinkifyProvider } from "../src/linkify.js";
import {
  closeAllEditors,
  openDocument,
  updateShellCheckSetting,
} from "./helpers.js";

const repoRoot = path.resolve(fileURLToPath(import.meta.url), "../../..");
const fixtureRoot = vscode.Uri.file(
  path.join(repoRoot, "test", "fixtures", "linkify"),
);
const NOT_CANCELLED = {
  isCancellationRequested: false,
} as vscode.CancellationToken;

/** A source link's text, and the fixture it opens or undefined for none. */
interface SourceLink {
  readonly text: string;
  readonly target: string | undefined;
}

/** The fixture script at `relativePath`. */
function openFixture(relativePath: string): Thenable<vscode.TextDocument> {
  return vscode.workspace.openTextDocument(
    vscode.Uri.joinPath(fixtureRoot, relativePath),
  );
}

/** The source links of `document`, resolved, with the wiki links left out. */
async function sourceLinks(
  linker: LinkifyProvider,
  document: vscode.TextDocument,
): Promise<SourceLink[]> {
  const links = (await linker.provideDocumentLinks(document, NOT_CANCELLED))!;
  const result: SourceLink[] = [];
  for (const link of links) {
    if (link.target) {
      continue;
    }
    const resolved = await linker.resolveDocumentLink(link);
    const target = resolved?.target;
    result.push({
      text: document.getText(link.range),
      target:
        target &&
        path.relative(fixtureRoot.fsPath, target.fsPath).replaceAll("\\", "/"),
    });
  }
  return result;
}

/** A fixture script and the source links it should get. */
interface FixtureCase {
  readonly name: string;
  readonly script: string;
  readonly useWorkspaceRootAsCwd?: boolean;
  /** The workspace folder the script is in, or undefined for none. */
  readonly workspaceFolder?: vscode.Uri;
  readonly expected: SourceLink[];
}

const FIXTURE_CASES: readonly FixtureCase[] = [
  {
    name: "relative path links the file beside the script",
    script: "scripts/relative.sh",
    expected: [{ text: "lib.sh", target: "scripts/lib.sh" }],
  },
  {
    name: "leading SCRIPTDIR links from the script's folder",
    script: "scripts/scriptdir.sh",
    expected: [{ text: "SCRIPTDIR/../lib/helper.sh", target: "lib/helper.sh" }],
  },
  {
    name: "file missing from the working directory links the one in source-path",
    script: "scripts/source-path.sh",
    expected: [{ text: "helper.sh", target: "lib/helper.sh" }],
  },
  {
    name: "useWorkspaceRootAsCwd on links from the workspace folder",
    script: "scripts/workspace-root.sh",
    useWorkspaceRootAsCwd: true,
    workspaceFolder: fixtureRoot,
    expected: [{ text: "lib/helper.sh", target: "lib/helper.sh" }],
  },
  {
    name: "useWorkspaceRootAsCwd off leaves a folder-relative path without a target",
    script: "scripts/workspace-root.sh",
    workspaceFolder: fixtureRoot,
    expected: [{ text: "lib/helper.sh", target: undefined }],
  },
  {
    name: "useWorkspaceRootAsCwd on links SCRIPTDIR from the workspace folder",
    script: "scripts/scriptdir-workspace-root.sh",
    useWorkspaceRootAsCwd: true,
    workspaceFolder: fixtureRoot,
    expected: [{ text: "SCRIPTDIR/lib/helper.sh", target: "lib/helper.sh" }],
  },
  {
    name: "absolute path links the file under the working directory",
    script: "scripts/absolute.sh",
    useWorkspaceRootAsCwd: true,
    workspaceFolder: fixtureRoot,
    expected: [{ text: "/lib/helper.sh", target: "lib/helper.sh" }],
  },
  {
    name: "absolute path links the file under source-path",
    script: "scripts/absolute-source-path.sh",
    expected: [{ text: "/helper.sh", target: "lib/helper.sh" }],
  },
  {
    name: "/dev/null gets no link and a missing file no target",
    script: "scripts/no-target.sh",
    expected: [{ text: "missing.sh", target: undefined }],
  },
];

suite("Document Link Provider", () => {
  teardown(async () => {
    await closeAllEditors();
  });

  test("Extension should linkify shellcheck directives automatically", async () => {
    const linker = new LinkifyProvider();
    const document = await openDocument(
      `#!/bin/bash

# shellcheck disable=SC1010
echo $SHELL

 #  shellcheck disable=SC1011
echo $SHELL

 #   shellcheck   disable=SC1012
eval \`uname -r\`

# shellcheck disable=SC1013

# No SC prefix:

# shellcheck disable=1014
echo $SHELL

 #  shellcheck disable=1015
echo $SHELL

 #   shellcheck   disable=1016
eval \`uname -r\`

# shellcheck disable=1017
`,
      "shellscript",
    );

    const links = await linker.provideDocumentLinks(document, {
      isCancellationRequested: false,
    } as vscode.CancellationToken);

    assert.ok(links);
    assert.strictEqual(links.length, 8);
    for (const [i, link] of links.entries()) {
      assert.strictEqual(link.target?.authority, "www.shellcheck.net");
      assert.strictEqual(link.target?.path, `/wiki/SC101${i}`);
    }
  });

  suite("source directives", () => {
    teardown(async () => {
      await updateShellCheckSetting("useWorkspaceRootAsCwd", undefined);
    });

    for (const {
      name,
      script,
      useWorkspaceRootAsCwd,
      workspaceFolder,
      expected,
    } of FIXTURE_CASES) {
      test(name, async () => {
        await updateShellCheckSetting(
          "useWorkspaceRootAsCwd",
          useWorkspaceRootAsCwd,
        );
        const linker = new LinkifyProvider(() => workspaceFolder);
        const document = await openFixture(script);

        const links = await sourceLinks(linker, document);

        assert.deepStrictEqual(links, expected);
      });
    }

    test("absolute path in an untitled script links the file", async () => {
      const helperPath = vscode.Uri.joinPath(fixtureRoot, "lib/helper.sh");
      const linker = new LinkifyProvider();
      const document = await openDocument(
        `# shellcheck source=${helperPath.fsPath}\n`,
        "shellscript",
      );

      const links = await sourceLinks(linker, document);

      assert.deepStrictEqual(links, [
        { text: helperPath.fsPath, target: "lib/helper.sh" },
      ]);
    });

    test("absolute path links the file under the working directory before itself", async () => {
      const directory = await fs.mkdtemp(path.join(os.tmpdir(), "linkify-"));
      try {
        const absolutePath = path.join(directory, "lib.sh");
        const nestedPath = path.join(
          directory,
          path.relative(path.parse(directory).root, absolutePath),
        );
        const script = path.join(directory, "script.sh");
        await fs.mkdir(path.dirname(nestedPath), { recursive: true });
        await fs.writeFile(absolutePath, "");
        await fs.writeFile(nestedPath, "");
        await fs.writeFile(script, `# shellcheck source=${absolutePath}\n`);
        const linker = new LinkifyProvider(() => undefined);
        const document = await vscode.workspace.openTextDocument(script);

        const [link] = await sourceLinks(linker, document);

        assert.strictEqual(
          path.resolve(fixtureRoot.fsPath, link.target!),
          vscode.Uri.file(nestedPath).fsPath,
        );
      } finally {
        await fs.rm(directory, { recursive: true, force: true });
      }
    });

    test("relative path in an untitled script gets no link", async () => {
      const linker = new LinkifyProvider();
      const document = await openDocument(
        "# shellcheck source=lib.sh\n",
        "shellscript",
      );

      const links = await sourceLinks(linker, document);

      assert.deepStrictEqual(links, []);
    });

    test("rule and path on one directive line link the wiki and the file", async () => {
      const linker = new LinkifyProvider();
      const document = await openFixture("scripts/mixed.sh");

      const links = (await linker.provideDocumentLinks(
        document,
        NOT_CANCELLED,
      ))!;
      const resolved = await Promise.all(
        links.map((link) => linker.resolveDocumentLink(link)),
      );

      assert.deepStrictEqual(
        resolved.map((link) => [
          document.getText(link!.range),
          link!.target?.scheme,
        ]),
        [
          ["SC1091", "https"],
          ["lib.sh", "file"],
        ],
      );
    });
  });
});
