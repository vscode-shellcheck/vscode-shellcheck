import * as vscode from "vscode";
import type { ShellCheckSettings } from "./settings.js";

/** What the gate needs from the provider besides the document and its settings. */
export interface GateContext {
  /** The workspace folder `ignorePatterns` and `enable` are judged in, if any. */
  folderPath: string | undefined;
  /** Whether the tool for these settings probed as working. */
  toolOk: boolean;
}

/**
 * The gate's answer for a document. The checks run in this order, which the
 * lint triggers depend on: a disabled document is cleared only after it has
 * passed the earlier checks.
 */
export type LintVerdict =
  | "lint"
  | "outOfReach"
  | "toolFailed"
  | "ignoredScheme"
  | "disabled"
  | "ignored";

/**
 * Whether the document is one the selector lints. The check reads no settings,
 * so the linter runs it before it reads them, since reading them clears results.
 */
export function isLintedDocument(
  textDocument: vscode.TextDocument,
  documentSelector: vscode.DocumentSelector,
): boolean {
  return !!vscode.languages.match(documentSelector, textDocument);
}

function isVirtualWorkspace(): boolean {
  const folders = vscode.workspace.workspaceFolders;
  return !!folders?.length && folders.every((f) => f.uri.scheme !== "file");
}

/**
 * The native program reads its files off the local disk, where no document of
 * a virtual workspace lives, and may not even exist on a machine that opens
 * one; only the wasm runtime reads through `workspace.fs`. Untitled documents
 * need no files and are still linted.
 */
export function isOutOfNativeReach(
  textDocument: vscode.TextDocument,
  settings: ShellCheckSettings,
): boolean {
  const { scheme } = textDocument.uri;
  return (
    settings.runtime === "native" &&
    scheme !== "file" &&
    scheme !== "untitled" &&
    isVirtualWorkspace()
  );
}

/** Whether ShellCheck lints the document, and if not, which check stops it. */
export function lintVerdict(
  textDocument: vscode.TextDocument,
  settings: ShellCheckSettings,
  context: GateContext,
): LintVerdict {
  if (isOutOfNativeReach(textDocument, settings)) {
    return "outOfReach";
  }
  if (!context.toolOk) {
    return "toolFailed";
  }
  if (settings.ignoreFileSchemes.has(textDocument.uri.scheme)) {
    return "ignoredScheme";
  }
  if (!settings.enabled) {
    return "disabled";
  }
  if (
    settings.fileMatcher.excludes(textDocument.fileName, context.folderPath)
  ) {
    return "ignored";
  }
  return "lint";
}
