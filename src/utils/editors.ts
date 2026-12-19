import * as vscode from "vscode";

/** Whether a text editor tab shows the file. */
export function isShownInEditor(uri: vscode.Uri): boolean {
  return vscode.window.tabGroups.all.some((group) =>
    group.tabs.some(
      (tab) =>
        tab.input instanceof vscode.TabInputText &&
        tab.input.uri.toString() === uri.toString(),
    ),
  );
}
