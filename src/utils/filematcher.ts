// Originally stolen from vscode-jshint:
// https://github.com/Microsoft/vscode-jshint/blob/ab784c08de7bbc6bac5b5c3fe1c1fbaa3fea110f/jshint-server/src/server.ts#L258
import picomatch from "picomatch";

export interface FileSettings {
  readonly [pattern: string]: boolean;
}

// picomatch treats `\` as an escape unless `windows` is on, so paths from
// `fsPath` have to be compared in POSIX form.
function toPosixPath(fsPath: string): string {
  return fsPath.replace(/\\/g, "/");
}

// On Windows, VS Code gives a file's drive letter in lower case and
// `getWorkspaceFolderPath` gives the folder's in upper case.
function upperCaseDrive(posixPath: string): string {
  return /^[a-z]:/.test(posixPath)
    ? posixPath.charAt(0).toUpperCase() + posixPath.slice(1)
    : posixPath;
}

const MATCH_OPTIONS = { dot: true, windows: false } as const;

export class FileMatcher {
  private isExcluded: picomatch.Matcher;
  private excludeCache: Record<string, boolean>;

  constructor() {
    this.isExcluded = picomatch([], MATCH_OPTIONS);
    this.excludeCache = {};
  }

  private pickTrueKeys(obj: FileSettings): string[] {
    return Object.keys(obj).filter((pattern) => obj[pattern] === true);
  }

  public configure(exclude: FileSettings): void {
    this.excludeCache = {};
    this.isExcluded = picomatch(this.pickTrueKeys(exclude), MATCH_OPTIONS);
  }

  private relativeTo(fsPath: string, folder?: string): string {
    if (!folder) {
      return fsPath;
    }
    // A drive root such as `D:/` already ends in the separator.
    const base = folder.replace(/\/$/, "");
    const rest = fsPath.substring(base.length);
    // The separator check keeps `/ws` from claiming `/wsx/script.sh`.
    const isInside =
      upperCaseDrive(fsPath).startsWith(upperCaseDrive(base)) &&
      (rest === "" || rest.startsWith("/"));
    return isInside ? rest.substring(1) : fsPath;
  }

  public excludes(fsPath: string, root?: string): boolean {
    if (!fsPath) {
      return true;
    }
    if (Object.prototype.hasOwnProperty.call(this.excludeCache, fsPath)) {
      return this.excludeCache[fsPath];
    }
    const shouldBeExcluded = this.isExcluded(
      this.relativeTo(
        toPosixPath(fsPath),
        root ? toPosixPath(root) : undefined,
      ),
    );
    this.excludeCache[fsPath] = shouldBeExcluded;
    return shouldBeExcluded;
  }
}
