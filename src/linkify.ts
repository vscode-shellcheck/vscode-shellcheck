import * as vscode from "vscode";
import { fromGuestPath, planDocumentMount } from "./runtime/wasm/guest-path.js";
import { getWikiUrlForRule } from "./utils/link.js";

/** Resolves a Uri to the workspace folder that holds it, if any. */
export type WorkspaceFolderLookup = (uri: vscode.Uri) => vscode.Uri | undefined;

/**
 * A `source=` path, linked once one of its candidates is found to be a file.
 */
class SourceDirectiveLink extends vscode.DocumentLink {
  constructor(
    range: vscode.Range,
    /** Where ShellCheck would look for the file, in the order it looks. */
    readonly candidates: readonly vscode.Uri[],
  ) {
    super(range);
  }
}

const SCRIPTDIR = "SCRIPTDIR";
/** The root of an absolute POSIX path, or of a Windows one with a drive letter. */
const PATH_ROOT = /^(\/+|[A-Za-z]:[\\/]+)/;

export class LinkifyProvider implements vscode.DocumentLinkProvider {
  constructor(
    private readonly getWorkspaceFolder: WorkspaceFolderLookup = (uri) =>
      vscode.workspace.getWorkspaceFolder(uri)?.uri,
  ) {}

  public provideDocumentLinks(
    document: vscode.TextDocument,
    token: vscode.CancellationToken,
  ): vscode.ProviderResult<vscode.DocumentLink[]> {
    // Possible shellcheck directives:
    //   - # shellcheck disable=code,code,...
    //   - # shellcheck disable=SC0000-SC9999
    // This method first find matching directives, then extracting rule ids and do linkify.

    const text = document.getText();
    const directivePattern = /^[ \t]*#[ \t]*shellcheck[ \t]+disable=.+$/gm;
    const result: vscode.DocumentLink[] = [];

    const matches = text.matchAll(directivePattern);
    for (const match of matches) {
      if (match.index) {
        const startPosition = document.positionAt(match.index!);
        this.getMatchesOnLine(startPosition, match[0], result);
      }
    }

    result.push(...this.sourceLinks(document));
    return result;
  }

  public async resolveDocumentLink(
    link: vscode.DocumentLink,
  ): Promise<vscode.DocumentLink | undefined> {
    if (!(link instanceof SourceDirectiveLink)) {
      return link;
    }
    for (const candidate of link.candidates) {
      if (await isFile(candidate)) {
        link.target = candidate;
        return link;
      }
    }
    return undefined;
  }

  private getMatchesOnLine(
    startPosition: vscode.Position,
    line: string,
    result: vscode.DocumentLink[],
  ) {
    const pattern = /\b(SC)?\d{4}\b/g;
    const matches = line.matchAll(pattern);
    for (const match of matches) {
      const ruleId = match[0];
      const url = getWikiUrlForRule(ruleId);
      const position = startPosition.translate(0, match.index);
      const range = new vscode.Range(
        position,
        position.translate(0, ruleId.length),
      );

      const link = new vscode.DocumentLink(range, vscode.Uri.parse(url));
      result.push(link);
    }
  }

  /**
   * Links the path of each `source=` directive key. The files are only looked
   * for in `resolveDocumentLink`, so a document's links cost no file system
   * access until one is hovered or followed.
   */
  private sourceLinks(document: vscode.TextDocument): SourceDirectiveLink[] {
    const directives = findDirectiveKeys(document);
    const sourcePaths = directives
      .filter((directive) => directive.key === "source-path")
      .map((directive) => directive.value);
    const links: SourceDirectiveLink[] = [];
    for (const directive of directives) {
      // ShellCheck's way of saying "don't follow this source".
      if (directive.key !== "source" || directive.value === "/dev/null") {
        continue;
      }
      const candidates = this.sourceCandidates(
        document.uri,
        directive.value,
        sourcePaths,
      );
      if (candidates.length) {
        links.push(new SourceDirectiveLink(directive.range, candidates));
      }
    }
    return links;
  }

  /**
   * Mirrors ShellCheck's `findSourceFile`: the path against the working
   * directory the linter gives ShellCheck, then against each `source-path`.
   * An absolute path is tried without its root in those places first, and as
   * is only after them.
   */
  private sourceCandidates(
    document: vscode.Uri,
    sourcePath: string,
    sourcePaths: readonly string[],
  ): vscode.Uri[] {
    const workingDirectory = this.workingDirectory(document);
    // The linter passes the script on stdin, so ShellCheck takes its working
    // directory for the script's.
    const resolve = (base: vscode.Uri | undefined, path: string) =>
      resolvePath(document, base, workingDirectory, path);

    const relativePath = sourcePath.replace(PATH_ROOT, "");
    const candidates = [resolve(workingDirectory, relativePath)];
    for (const searchPath of sourcePaths) {
      const searchDirectory = resolve(workingDirectory, searchPath);
      candidates.push(
        searchDirectory && resolve(searchDirectory, relativePath),
      );
    }
    if (relativePath !== sourcePath) {
      candidates.push(resolve(workingDirectory, sourcePath));
    }
    return candidates.filter((candidate) => candidate !== undefined);
  }

  private workingDirectory(document: vscode.Uri): vscode.Uri | undefined {
    const useWorkspaceRootAsCwd = vscode.workspace
      .getConfiguration("shellcheck", document)
      .get("useWorkspaceRootAsCwd", false);
    const plan = planDocumentMount(
      document,
      this.getWorkspaceFolder(document),
      useWorkspaceRootAsCwd,
    );
    return plan && fromGuestPath(plan.root, plan.pwd);
  }
}

interface DirectiveKey {
  readonly key: string;
  readonly value: string;
  /** Where the value sits in the document. */
  readonly range: vscode.Range;
}

/** Every `key=value` of every `# shellcheck` directive, in document order. */
function findDirectiveKeys(document: vscode.TextDocument): DirectiveKey[] {
  const directivePattern = /^[ \t]*#[ \t]*shellcheck[ \t]+(.+)$/gm;
  const keyPattern = /(?<=^|[ \t])([\w-]+)=(\S+)/g;
  const keys: DirectiveKey[] = [];
  for (const directive of document.getText().matchAll(directivePattern)) {
    const keysOffset =
      directive.index + directive[0].length - directive[1].length;
    for (const { 1: key, 2: value, index } of directive[1].matchAll(
      keyPattern,
    )) {
      const valueOffset = keysOffset + index + key.length + 1;
      const range = new vscode.Range(
        document.positionAt(valueOffset),
        document.positionAt(valueOffset + value.length),
      );
      keys.push({ key, value, range });
    }
  }
  return keys;
}

/**
 * `path` as ShellCheck reads it: absolute as is, else against `base`, with a
 * leading `SCRIPTDIR` segment standing for `scriptDirectory`.
 * Undefined when the folder it needs is unknown.
 */
function resolvePath(
  document: vscode.Uri,
  base: vscode.Uri | undefined,
  scriptDirectory: vscode.Uri | undefined,
  path: string,
): vscode.Uri | undefined {
  if (PATH_ROOT.test(path)) {
    // An untitled script is linted from the local file system.
    return document.scheme === "file" || document.scheme === "untitled"
      ? vscode.Uri.file(path)
      : document.with({ path });
  }
  const [first, ...rest] = path.split("/");
  if (first === SCRIPTDIR) {
    return scriptDirectory && vscode.Uri.joinPath(scriptDirectory, ...rest);
  }
  return base && vscode.Uri.joinPath(base, path);
}

async function isFile(uri: vscode.Uri): Promise<boolean> {
  try {
    const { type } = await vscode.workspace.fs.stat(uri);
    return (type & vscode.FileType.File) !== 0;
  } catch {
    return false;
  }
}
