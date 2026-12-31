import * as vscode from "vscode";
import { ShellCheckExtensionApi } from "./api.js";
import { LinkifyProvider } from "./linkify.js";
import ShellCheckProvider from "./linter.js";
import { RuntimeManager } from "./runtime/manager.js";
import { startLogging } from "./utils/logging/index.js";
import { MarkdownDiagnosticProvider } from "./markdown-diagnostics.js";
import { StatusBar } from "./status-bar.js";
import { registerWhatsNew } from "./whats-new.js";

export function activate(
  context: vscode.ExtensionContext,
): ShellCheckExtensionApi {
  const outputChannel = startLogging(context);

  const runtimeManager = new RuntimeManager(context);
  context.subscriptions.push(runtimeManager);

  const linter = new ShellCheckProvider(context, runtimeManager, () =>
    outputChannel.show(true),
  );
  context.subscriptions.push(linter);

  context.subscriptions.push(
    new StatusBar(linter, () => outputChannel.show(true)),
  );

  context.subscriptions.push(
    vscode.languages.registerHoverProvider(
      ShellCheckProvider.LANGUAGES,
      new MarkdownDiagnosticProvider((uri) => linter.getDiagnostics(uri)),
    ),
  );

  // link provider
  for (const language of ShellCheckProvider.LANGUAGES) {
    const linker = vscode.languages.registerDocumentLinkProvider(
      language,
      new LinkifyProvider(),
    );
    context.subscriptions.push(linker);
  }

  context.subscriptions.push(registerWhatsNew(context));

  // public API surface
  return linter.provideApi();
}

export function deactivate(): void {}
