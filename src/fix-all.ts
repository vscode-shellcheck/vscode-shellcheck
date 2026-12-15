import * as vscode from "vscode";
import type { ParseResult } from "./parser.js";

/** The merged fix-all action, and how many results' fixes it kept. */
export interface FixAll {
  codeAction: vscode.CodeAction;
  /** Results whose fix was kept; one dropped for overlapping another is not counted. */
  kept: number;
}

/**
 * Returns whether two ranges conflict, so that applying both edits together
 * would be ambiguous.
 */
function isConflicting(a: vscode.Range, b: vscode.Range): boolean {
  const shared = a.intersection(b);
  if (shared === undefined) {
    return false;
  }
  if (!shared.isEmpty) {
    return true;
  }
  // Touching ranges and an insertion at the edge of another range share only a
  // point, which is not a conflict. Two insertions at the same point are, since
  // one fix's quotes and another's braces must not both land there.
  if (a.isEmpty && b.isEmpty) {
    return true;
  }
  return [a, b].some(
    (range) =>
      range.start.isBefore(shared.start) && shared.start.isBefore(range.end),
  );
}

/** Merges the results' fixes into one fix-all action, reporting what it kept. */
export function mergeFixAll(
  results: readonly ParseResult[],
): FixAll | undefined {
  const codeActions = results.flatMap(({ codeAction }) =>
    codeAction ? [codeAction] : [],
  );

  let kept = 0;
  if (codeActions.length > 0) {
    const fixAll = new vscode.CodeAction(
      `ShellCheck: ${vscode.l10n.t("Fix all auto-fixable issues")}`,
      FixAllProvider.fixAllCodeActionKind,
    );

    for (const action of codeActions) {
      let keptThisAction = false;
      if (action.diagnostics) {
        if (!fixAll.diagnostics) {
          fixAll.diagnostics = [];
        }
        fixAll.diagnostics.push(...action.diagnostics);
      }
      if (action.edit) {
        if (!fixAll.edit) {
          fixAll.edit = new vscode.WorkspaceEdit();
        }
        for (const [uri, edits] of action.edit.entries()) {
          const existingEdits = fixAll.edit.get(uri);
          // if any edit overlaps with existing edits, skip all edits for this
          // URI to prevent wrong behavior from applying conflicting fixes
          const hasOverlap = edits.some((edit) =>
            existingEdits.some((existingEdit) =>
              isConflicting(existingEdit.range, edit.range),
            ),
          );
          if (!hasOverlap) {
            fixAll.edit.set(uri, edits);
            keptThisAction = true;
          }
        }
      }
      if (keptThisAction) {
        kept++;
      }
    }
    return { codeAction: fixAll, kept };
  }

  return undefined;
}

export class FixAllProvider implements vscode.CodeActionProvider {
  public static readonly fixAllCodeActionKind =
    vscode.CodeActionKind.SourceFixAll.append("shellcheck");

  public static metadata: vscode.CodeActionProviderMetadata = {
    providedCodeActionKinds: [FixAllProvider.fixAllCodeActionKind],
  };

  public constructor(
    /** The linter's own results for a document, which carry its fixes. */
    private readonly resultsFor: (
      document: vscode.TextDocument,
    ) => readonly ParseResult[] | undefined,
  ) {}

  public provideCodeActions(
    document: vscode.TextDocument,
    _range: vscode.Range | vscode.Selection,
    context: vscode.CodeActionContext,
    _token: vscode.CancellationToken,
  ): vscode.CodeAction[] {
    if (!context.only) {
      return [];
    }

    if (
      !context.only.contains(FixAllProvider.fixAllCodeActionKind) &&
      !FixAllProvider.fixAllCodeActionKind.contains(context.only)
    ) {
      return [];
    }

    const fixAllAction = mergeFixAll(
      this.resultsFor(document) ?? [],
    )?.codeAction;
    if (!fixAllAction) {
      return [];
    }

    return [fixAllAction];
  }
}
