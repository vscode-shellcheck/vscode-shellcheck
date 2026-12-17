import { SemVer } from "semver";
import * as vscode from "vscode";
import { ShellCheckExtensionApi } from "./api.js";
import {
  applyFailureEffect,
  describeShellCheckError,
  effectOfSelection,
  FailureActionHost,
  FailureNotification,
  WasmFailureNotifier,
} from "./failure-ux.js";
import {
  ConfigFileChange,
  ConfigFileWatcher,
  isAffected,
  parseRcArgs,
} from "./config-files.js";
import {
  FailureReason,
  fixAllInWorkspace,
  FileLint,
} from "./fix-all-workspace.js";
import { FixAllProvider } from "./fix-all.js";
import {
  isLintedDocument,
  isOutOfNativeReach,
  LintVerdict,
  lintVerdict,
} from "./lint-gate.js";
import { createParser, ParseResult } from "./parser.js";
import { RuntimeManager } from "./runtime/manager.js";
import { nativeRuntime } from "./runtime/native.js";
import {
  LintResult,
  RunTimeoutError,
  RunnerDisposedError,
  RunSupersededError,
  RuntimeKind,
  WasmRuntimeError,
} from "./runtime/types.js";
import { hasHostAbsolutePath } from "./runtime/wasm/guest-path.js";
import { resolveDocumentMount } from "./runtime/wasm/workspace-fs.js";
import {
  checkIfConfigurationChanged,
  getWorkspaceSettings,
  RunTrigger,
  ShellCheckSettings,
} from "./settings.js";
import { ThrottledDelayer } from "./utils/async.js";
import { isShownInEditor } from "./utils/editors.js";
import { FileMatcher, FileSettings } from "./utils/filematcher.js";
import { getWikiUrlForRule } from "./utils/link.js";
import * as logging from "./utils/logging/index.js";
import { getWorkspaceFolderPath } from "./utils/path.js";
import { shellDialectForUri } from "./utils/shell-dialect.js";
import type { StatusSnapshot, StatusSource } from "./status-bar.js";

namespace CommandIds {
  export const runLint: string = "shellcheck.runLint";
  export const disableCheckForLine: string = "shellcheck.disableCheckForLine";
  export const openRuleDoc: string = "shellcheck.openRuleDoc";
  export const collectDiagnostics: string = "shellcheck.collectDiagnostics";
  export const fixAllInWorkspace: string = "shellcheck.fixAllInWorkspace";
}

/**
 * Tool status key for the wasm runtime, which has no executable path. The NUL
 * byte cannot appear in one, so it cannot collide.
 */
const WASM_STATUS_KEY = "\u0000wasm";

function toolStatusKey(settings: ShellCheckSettings): string {
  return settings.runtime === "wasm"
    ? WASM_STATUS_KEY
    : settings.executable.path;
}

/** Debounce for `onType`, longer for wasm because a lint costs several times
 * more there and a keystroke-rate debounce would keep it saturated. */
function lintDelay(settings: ShellCheckSettings): number {
  if (settings.trigger !== RunTrigger.onType) {
    return 0;
  }
  return settings.runtime === "wasm" ? 750 : 250;
}

/** Whether `shellcheck.ignorePatterns` skips a file, read without opening it. */
function isIgnoredByPatterns(uri: vscode.Uri): boolean {
  const matcher = new FileMatcher();
  matcher.configure(
    vscode.workspace
      .getConfiguration("shellcheck", uri)
      .get<FileSettings>(ShellCheckSettings.keys.ignorePatterns, {}),
  );
  return matcher.excludes(uri.fsPath, getWorkspaceFolderPath(uri, false));
}

/** A finished run: the text it linted, what it found and how it exited. */
interface LintRun {
  text: string;
  results: ParseResult[];
  exitCode: number | null;
}

/** What happened to a document while the workspace run was linting it. */
interface HeldLint {
  /** The run has the document open, so a request from now on is for a change. */
  opened: boolean;
  /** The document of the last lint requested since then. */
  requested?: vscode.TextDocument;
}

export type ToolStatus =
  | { ok: true; version: SemVer; ghcVersion?: string }
  | { ok: false; reason: "executableNotFound" | "executionFailed" };

function toolStatusByError(error: any): ToolStatus {
  if (error && error instanceof Error) {
    const e = error as NodeJS.ErrnoException;
    if (e.code === "ENOENT") {
      return { ok: false, reason: "executableNotFound" };
    }
  }

  return { ok: false, reason: "executionFailed" };
}

export default class ShellCheckProvider
  implements vscode.CodeActionProvider, StatusSource
{
  public static readonly LANGUAGES = ["shellscript", "bats"];

  public static readonly providedCodeActionKinds = [
    vscode.CodeActionKind.QuickFix,
    vscode.CodeActionKind.Source,
  ];

  public static readonly metadata: vscode.CodeActionProviderMetadata = {
    providedCodeActionKinds: ShellCheckProvider.providedCodeActionKinds,
  };

  private delayers: {
    [key: string]: ThrottledDelayer<LintRun | undefined>;
  };
  private readonly settingsByUri: Map<string, ShellCheckSettings>;
  private readonly toolStatusByPath: Map<string, ToolStatus>;
  private readonly toolProbes: Map<string, Promise<void>>;
  /** Documents the workspace run is linting. Other lints of them are held
   * back, since they would supersede the run's own lint of the same document. */
  private readonly lintHeldForFix: Map<string, HeldLint>;
  /** Files the run cleared. They are not linted again until an editor shows them. */
  private readonly clearedFiles: Set<string>;
  private readonly diagnosticCollection: vscode.DiagnosticCollection;
  private readonly codeActionCollection: Map<
    string,
    { version: number; results: ParseResult[] }
  >;
  private readonly additionalDocumentFilters: Set<vscode.DocumentFilter>;
  private wasmExecutablePathNoticed: boolean;
  /** Lives as long as the extension host, so `onDidChangeConfiguration`
   * deliberately leaves it alone. */
  private readonly wasmFailureNotifier: WasmFailureNotifier;
  private readonly configFileWatcher: ConfigFileWatcher;
  private readonly statusEmitter = new vscode.EventEmitter<vscode.Uri>();
  public readonly onDidChangeStatus = this.statusEmitter.event;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly runtimeManager: RuntimeManager,
    /** Reveals the output channel owned by `activate`. */
    private readonly revealLog: () => void,
  ) {
    this.delayers = Object.create(null);
    this.settingsByUri = new Map();
    this.toolStatusByPath = new Map();
    this.toolProbes = new Map();
    this.lintHeldForFix = new Map();
    this.clearedFiles = new Set();
    this.diagnosticCollection =
      vscode.languages.createDiagnosticCollection("shellcheck");
    this.codeActionCollection = new Map();
    this.additionalDocumentFilters = new Set();
    this.wasmExecutablePathNoticed = false;
    this.wasmFailureNotifier = new WasmFailureNotifier(
      nativeRuntime !== undefined,
    );

    // code actions
    for (const language of ShellCheckProvider.LANGUAGES) {
      context.subscriptions.push(
        vscode.languages.registerCodeActionsProvider(
          language,
          this,
          ShellCheckProvider.metadata,
        ),
      );
      context.subscriptions.push(
        vscode.languages.registerCodeActionsProvider(
          language,
          new FixAllProvider((document) => this.freshResults(document)),
          FixAllProvider.metadata,
        ),
      );
    }

    // commands
    context.subscriptions.push(
      vscode.commands.registerCommand(
        CommandIds.openRuleDoc,
        async (url: string) => {
          return await vscode.commands.executeCommand(
            "vscode.open",
            vscode.Uri.parse(url),
          );
        },
      ),
      vscode.commands.registerCommand(
        CommandIds.disableCheckForLine,
        async (
          document: vscode.TextDocument,
          ruleId: string,
          range: vscode.Range,
        ) => {
          return await this.disableCheckForLine(document, ruleId, range);
        },
      ),
      vscode.commands.registerTextEditorCommand(
        CommandIds.runLint,
        async (editor) => {
          return await this.triggerLint(editor.document);
        },
      ),
      vscode.commands.registerTextEditorCommand(
        CommandIds.collectDiagnostics,
        async (editor) => {
          return await this.collectDiagnostics(editor.document);
        },
      ),
      vscode.commands.registerCommand(
        CommandIds.fixAllInWorkspace,
        async () => {
          return await fixAllInWorkspace({
            lintFile: (uri) => this.lintForFix(uri),
            clearFile: (uri) => this.clearFile(uri),
          });
        },
      ),
    );

    // event handlers
    vscode.workspace.onDidChangeConfiguration(
      this.onDidChangeConfiguration,
      this,
      context.subscriptions,
    );
    vscode.workspace.onDidOpenTextDocument(
      this.onDidOpenTextDocument,
      this,
      context.subscriptions,
    );
    vscode.window.onDidChangeVisibleTextEditors(
      this.onDidChangeVisibleTextEditors,
      this,
      context.subscriptions,
    );
    vscode.workspace.onDidCloseTextDocument(
      this.onDidCloseTextDocument,
      this,
      context.subscriptions,
    );
    vscode.workspace.onDidChangeTextDocument(
      this.onDidChangeTextDocument,
      this,
      context.subscriptions,
    );
    vscode.workspace.onDidSaveTextDocument(
      this.onDidSaveTextDocument,
      this,
      context.subscriptions,
    );

    this.configFileWatcher = new ConfigFileWatcher((change) =>
      this.onDidChangeConfigFile(change),
    );

    // Shellcheck all open shell documents
    this.triggerLintForEntireWorkspace();
  }

  /** A file the run cleared gets its lint back once an editor shows it again. */
  private async onDidChangeVisibleTextEditors(
    editors: readonly vscode.TextEditor[],
  ) {
    for (const { document } of editors) {
      if (this.clearedFiles.has(document.uri.toString())) {
        await this.lintAgain(document);
      }
    }
  }

  private async lintAgain(textDocument: vscode.TextDocument) {
    try {
      await this.triggerLint(textDocument);
    } catch (error) {
      logging.error(`lintAgain: ${error}`);
    }
  }

  private onDidCloseTextDocument(textDocument: vscode.TextDocument) {
    this.setResultCollections(textDocument.uri);
    this.runtimeManager.cancel(textDocument.uri.toString());
    this.settingsByUri.delete(textDocument.uri.toString());
    this.delayers[textDocument.uri.toString()]?.cancel();
    delete this.delayers[textDocument.uri.toString()];
  }

  private onDidChangeConfiguration(e: vscode.ConfigurationChangeEvent) {
    if (!checkIfConfigurationChanged(e)) {
      return;
    }

    this.settingsByUri.clear();
    this.toolStatusByPath.clear();
    this.wasmExecutablePathNoticed = false;
    this.runtimeManager.refresh();
    this.configFileWatcher.update();

    // Shellcheck all open shell documents
    this.triggerLintForEntireWorkspace();
  }

  private async onDidChangeConfigFile(change: ConfigFileChange) {
    for (const textDocument of vscode.workspace.textDocuments) {
      if (!this.isAllowedTextDocument(textDocument)) {
        continue;
      }
      try {
        const settings = await this.getSettings(textDocument);
        const document = {
          uri: textDocument.uri,
          runtime: settings.runtime,
          rcArgs: parseRcArgs(settings.customArgs),
        };
        if (isAffected(change, document)) {
          await this.triggerLint(textDocument);
        }
      } catch (error) {
        logging.error(`onDidChangeConfigFile: ${error}`);
      }
    }
  }

  private async onDidOpenTextDocument(textDocument: vscode.TextDocument) {
    try {
      await this.triggerLint(textDocument);
    } catch (error) {
      logging.error(`onDidOpenTextDocument: ${error}`);
    }
  }

  private async onDidChangeTextDocument(
    textDocumentChangeEvent: vscode.TextDocumentChangeEvent,
  ) {
    if (textDocumentChangeEvent.document.uri.scheme === "output") {
      /*
       * Special case: silently drop any event that comes from
       * an output channel. This avoids an endless feedback loop,
       * which would occur if this handler were to log something
       * to our own channel.
       * Output channels cannot be shell scripts anyway.
       */
      return;
    }
    try {
      await this.triggerLint(
        textDocumentChangeEvent.document,
        (settings) => settings.trigger === RunTrigger.onType,
      );
    } catch (error) {
      logging.error(`onDidChangeTextDocument: ${error}`);
    }
  }

  private async onDidSaveTextDocument(textDocument: vscode.TextDocument) {
    try {
      await this.triggerLint(
        textDocument,
        (settings) => settings.trigger === RunTrigger.onSave,
      );
    } catch (error) {
      logging.error(`onDidSaveTextDocument ${error}`);
    }
  }

  private async triggerLintForEntireWorkspace() {
    for await (const textDocument of vscode.workspace.textDocuments) {
      try {
        await this.triggerLint(textDocument);
      } catch (error) {
        logging.error(`triggerLintForEntireWorkspace: ${error}`);
      }
    }
  }

  public dispose(): void {
    for (const delayer of Object.values(this.delayers)) {
      delayer.cancel();
    }
    this.configFileWatcher.dispose();
    this.codeActionCollection.clear();
    this.diagnosticCollection.dispose();
    this.statusEmitter.dispose();
  }

  public getDiagnostics(uri: vscode.Uri): readonly vscode.Diagnostic[] {
    return this.diagnosticCollection.get(uri) ?? [];
  }

  private async getSettings(
    textDocument: vscode.TextDocument,
  ): Promise<ShellCheckSettings> {
    if (!this.settingsByUri.has(textDocument.uri.toString())) {
      await this.updateConfiguration(textDocument);
      this.statusEmitter.fire(textDocument.uri);
    }
    return this.settingsByUri.get(textDocument.uri.toString())!;
  }

  private async updateConfiguration(textDocument: vscode.TextDocument) {
    const settings = await getWorkspaceSettings(this.context, textDocument);

    this.settingsByUri.set(textDocument.uri.toString(), settings);
    this.setResultCollections(textDocument.uri);

    if (settings.runtime === "wasm") {
      this.reportWasmLimitations(textDocument, settings);
    }

    if (isOutOfNativeReach(textDocument, settings)) {
      // Not even the version probe: it would spawn a program for a document
      // it cannot lint.
      logging.info(
        'shellcheck: %s belongs to a virtual workspace, which only shellcheck.runtime "wasm" can lint',
        textDocument.uri.toString(),
      );
      return;
    }

    const statusKey = toolStatusKey(settings);
    if (settings.enabled && !this.toolStatusByPath.has(statusKey)) {
      // Shared, or documents opened together would each spawn a probe and
      // report each of its failures.
      let probe = this.toolProbes.get(statusKey);
      if (!probe) {
        probe = this.probeTool(settings, statusKey).finally(() =>
          this.toolProbes.delete(statusKey),
        );
        this.toolProbes.set(statusKey, probe);
      }
      await probe;
    }
  }

  private async probeTool(
    settings: ShellCheckSettings,
    statusKey: string,
  ): Promise<void> {
    if (settings.runtime === "wasm") {
      // The module is bundled, so its version is known without probing it,
      // and there is nothing the user could update. Imported on demand, as
      // a static import would load the package in every native session.
      const { SHELLCHECK_VERSION, BUILD_INFO } =
        await import("@vscode-shellcheck/shellcheck-wasm/client");
      const version = new SemVer(SHELLCHECK_VERSION);
      this.toolStatusByPath.set(statusKey, {
        ok: true,
        version,
        ghcVersion: BUILD_INFO.ghcVersion,
      });
      logging.info(`shellcheck (wasm) version: ${version}`);
      return;
    }

    // Prompt user to update shellcheck binary when necessary
    let toolStatus: ToolStatus;
    try {
      toolStatus = {
        ok: true,
        version: await nativeRuntime!.getToolVersion(settings.executable.path),
      };
    } catch (error: any) {
      logging.debug("Failed to get tool version: %O", error);
      this.showShellCheckError(error, settings.runtime);
      toolStatus = toolStatusByError(error);
    }
    this.toolStatusByPath.set(statusKey, toolStatus);

    if (toolStatus.ok) {
      if (settings.executable.bundled) {
        logging.info(`shellcheck (bundled) version: ${toolStatus.version}`);
      } else {
        logging.info(`shellcheck version: ${toolStatus.version}`);
        nativeRuntime!.tryPromptForUpdatingTool(toolStatus.version);
      }
    }
  }

  /** What the wasm sandbox silently cannot honour, on the settings it sees. */
  private reportWasmLimitations(
    textDocument: vscode.TextDocument,
    settings: ShellCheckSettings,
  ): void {
    if (!this.wasmExecutablePathNoticed) {
      const configuredPath = vscode.workspace
        .getConfiguration("shellcheck", textDocument)
        .get<string>(ShellCheckSettings.keys.executablePath);
      if (configuredPath) {
        this.wasmExecutablePathNoticed = true;
        logging.info(
          'shellcheck.executablePath is ignored while shellcheck.runtime is "wasm"',
        );
      }
    }

    if (textDocument.isUntitled) {
      logging.info(
        "shellcheck (wasm): %s has no folder to expose, so `.shellcheckrc` and `source` will not resolve for it",
        textDocument.uri.toString(),
      );
    }

    for (const arg of settings.customArgs) {
      if (hasHostAbsolutePath(arg)) {
        logging.warn(
          "shellcheck (wasm): the custom argument `%s` names a host path, which the sandbox does not expose under that name",
          arg,
        );
      }
    }
  }

  /** Results only while the document is still the text that was linted:
   * their ranges point into that text, so after an edit any action that edits
   * the document at them hits the wrong text. */
  private freshResults(
    document: vscode.TextDocument,
  ): readonly ParseResult[] | undefined {
    const linted = this.codeActionCollection.get(document.uri.toString());
    return linted?.version === document.version ? linted.results : undefined;
  }

  public provideCodeActions(
    document: vscode.TextDocument,
    range: vscode.Range | vscode.Selection,
    context: vscode.CodeActionContext,
    token: vscode.CancellationToken,
  ): vscode.ProviderResult<(vscode.Command | vscode.CodeAction)[]> {
    const actions: vscode.CodeAction[] = [];

    for (const diagnostic of context.diagnostics) {
      if (diagnostic.source !== "shellcheck") {
        continue;
      }

      if (
        typeof diagnostic.code === "object" &&
        typeof diagnostic.code.value === "string" &&
        diagnostic.code.value.startsWith("SC")
      ) {
        const ruleId = diagnostic.code.value;
        const title = `ShellCheck: ${vscode.l10n.t("Show wiki for {0}", ruleId)}`;
        const action = new vscode.CodeAction(
          title,
          vscode.CodeActionKind.QuickFix,
        );
        action.command = {
          title,
          command: CommandIds.openRuleDoc,
          arguments: [getWikiUrlForRule(ruleId)],
        };
        actions.push(action);
      }
    }

    const results = this.freshResults(document);
    if (!results) {
      return actions;
    }

    for (const diagnostic of context.diagnostics) {
      if (diagnostic.source !== "shellcheck") {
        continue;
      }

      if (
        typeof diagnostic.code === "object" &&
        typeof diagnostic.code.value === "string" &&
        diagnostic.code.value.startsWith("SC")
      ) {
        const ruleId = diagnostic.code.value;
        const title = `ShellCheck: ${vscode.l10n.t("Disable {0} for this line", ruleId)}`;
        const action = new vscode.CodeAction(
          title,
          vscode.CodeActionKind.QuickFix,
        );
        action.command = {
          title,
          command: CommandIds.disableCheckForLine,
          arguments: [document, ruleId, diagnostic.range],
        };
        actions.push(action);
      }
    }

    for (const result of results) {
      if (!result.codeAction) {
        continue;
      }

      if (!result.diagnostic.range.contains(range)) {
        continue;
      }

      actions.push(result.codeAction);
    }

    return actions;
  }

  public provideApi(): ShellCheckExtensionApi {
    return {
      apiVersion1: { registerDocumentFilter: this.registerDocumentFilter },
    };
  }

  private registerDocumentFilter = (documentFilter: vscode.DocumentFilter) => {
    if (this.additionalDocumentFilters.has(documentFilter)) {
      // Duplicate request. Ignore.
      return vscode.Disposable.from();
    }
    this.additionalDocumentFilters.add(documentFilter);
    // A new language ID may provide new configuration defaults
    this.settingsByUri.clear();
    this.toolStatusByPath.clear();
    // Re-evaluate all open shell documents due to updated filters
    this.triggerLintForEntireWorkspace();

    return {
      dispose: () => {
        this.additionalDocumentFilters.delete(documentFilter);
        // Reset configuration defaults
        this.settingsByUri.clear();
        this.toolStatusByPath.clear();
      },
    };
  };

  public getStatus(
    textDocument: vscode.TextDocument,
  ): StatusSnapshot | undefined {
    const settings = this.settingsByUri.get(textDocument.uri.toString());
    if (!settings) {
      return undefined;
    }
    return {
      runtime: settings.runtime,
      runtimeSetting: settings.runtimeSetting,
      canSwitchRuntime: nativeRuntime !== undefined,
      enabled: settings.enabled,
      trigger: settings.trigger,
      bundled: settings.executable.bundled,
      tool: this.toolStatusByPath.get(toolStatusKey(settings)),
    };
  }

  public isAllowedTextDocument(textDocument: vscode.TextDocument): boolean {
    const allowedDocumentSelector: vscode.DocumentSelector = [
      ...ShellCheckProvider.LANGUAGES,
      ...this.additionalDocumentFilters,
    ];
    return isLintedDocument(textDocument, allowedDocumentSelector);
  }

  /** The gate every lint goes through, the triggers and the run alike. */
  private lintGate(
    textDocument: vscode.TextDocument,
    settings: ShellCheckSettings,
  ): LintVerdict {
    return lintVerdict(textDocument, settings, {
      folderPath: getWorkspaceFolderPath(textDocument.uri, false),
      toolOk: this.toolStatusByPath.get(toolStatusKey(settings))?.ok === true,
    });
  }

  /**
   * Lints one file of the workspace for the fix-all run, open or not, and
   * reports what came of it. Other lints of it are held back meanwhile, and
   * one asked for by a change runs afterwards.
   */
  public async lintForFix(uri: vscode.Uri): Promise<FileLint> {
    const key = uri.toString();
    // An open document is already read, so only a closed one is judged before
    // it is opened. Otherwise an ignored file is read just to be skipped.
    const isOpen = vscode.workspace.textDocuments.some(
      (document) => document.uri.toString() === key,
    );
    if (!isOpen && isIgnoredByPatterns(uri)) {
      return { kind: "skipped" };
    }

    const held: HeldLint = { opened: false };
    this.lintHeldForFix.set(key, held);
    try {
      const textDocument = await vscode.workspace.openTextDocument(uri);
      held.opened = true;
      // Checked before the settings are read, since reading them clears the
      // document's results.
      if (!this.isAllowedTextDocument(textDocument)) {
        return { kind: "notShell" };
      }
      const settings = await this.getSettings(textDocument);
      // Checked before the gate, since a disabled document's tool is never
      // probed and the gate would call that a failed tool.
      if (!settings.enabled) {
        return { kind: "skipped" };
      }
      // Another lint may have read these settings and still be probing the
      // tool. Until that ends, the gate would call it a failed tool.
      await this.toolProbes.get(toolStatusKey(settings));
      switch (this.lintGate(textDocument, settings)) {
        case "lint":
          break;
        case "outOfReach":
          return { kind: "failed", reason: "outOfReach" };
        case "toolFailed":
          return { kind: "failed", reason: this.toolFailureReason(settings) };
        case "ignoredScheme":
        case "disabled":
        case "ignored":
          return { kind: "skipped" };
      }
      if (!settings.enableQuickFix) {
        return { kind: "quickFixOff" };
      }

      // A lint that timed out, failed or was superseded is a failure, not a
      // clean file.
      const run = await this.runLint(textDocument, settings);
      if (!run) {
        return { kind: "failed", reason: "lintUnfinished" };
      }
      // 0 is a clean file and 1 is findings; anything else is an error, which
      // the runner has logged.
      if (run.exitCode !== 0 && run.exitCode !== 1) {
        return { kind: "failed", reason: "toolError" };
      }
      return { kind: "linted", text: run.text, results: run.results };
    } catch (error) {
      logging.error("Unable to fix %s: %O", key, error);
      return { kind: "failed", reason: "unreadable" };
    } finally {
      this.lintHeldForFix.delete(key);
      this.lintIfRequested(held);
    }
  }

  /** Makes up for a lint that was held back, so no diagnostics stay stale. */
  private lintIfRequested({ requested }: HeldLint): void {
    if (!requested || requested.isClosed) {
      return;
    }
    if (isShownInEditor(requested.uri)) {
      this.lintAgain(requested);
    } else {
      // The run clears it anyway, maybe before this lint would finish.
      this.clearFile(requested.uri);
    }
  }

  /** Drops a file's diagnostics, and keeps it from being re-linted until an editor shows it. */
  public clearFile(uri: vscode.Uri): void {
    this.setResultCollections(uri);
    this.clearedFiles.add(uri.toString());
  }

  private toolFailureReason(settings: ShellCheckSettings): FailureReason {
    const status = this.toolStatusByPath.get(toolStatusKey(settings));
    if (status?.ok === false && status.reason === "executableNotFound") {
      return "toolNotFound";
    }
    return "toolFailed";
  }

  private async collectDiagnostics(textDocument: vscode.TextDocument) {
    const output: string[] = [
      "# ShellCheck Diagnostics Report\n",
      "## Document\n",
      `- URI: \`${textDocument.uri.toString()}\``,
      `- Language: \`${textDocument.languageId}\``,
      "",
    ];

    output.push("## ShellCheck\n");
    const settings: ShellCheckSettings = await this.getSettings(textDocument);
    const toolStatus = this.toolStatusByPath.get(toolStatusKey(settings));
    if (toolStatus && toolStatus.ok) {
      if (settings.runtime === "wasm") {
        output.push(
          `- Runtime: \`wasm (ShellCheck ${toolStatus.version}, GHC ${toolStatus.ghcVersion})\``,
          "",
        );
      } else {
        output.push(
          `- Runtime: \`${settings.runtime}\``,
          `- Version: \`${toolStatus.version}\``,
          `- Bundled: \`${settings.executable.bundled}\``,
          "",
        );
      }
    } else {
      output.push("- ShellCheck is not installed or not working");
      output.push("");
    }

    const warnings: string[] = [];
    if (!this.isAllowedTextDocument(textDocument)) {
      warnings.push("- Document is not a shell script or is filtered out");
    }

    if (settings.ignoreFileSchemes.has(textDocument.uri.scheme)) {
      warnings.push(
        `- File scheme of document is ignored: ${textDocument.uri.scheme} not in \`shellcheck.ignoreFileSchemes\``,
      );
    }

    if (isOutOfNativeReach(textDocument, settings)) {
      warnings.push(
        '- Document belongs to a virtual workspace, which only `shellcheck.runtime` `"wasm"` can lint',
      );
    }

    if (warnings.length) {
      output.push("## Warnings\n");
      output.push(...warnings);
      output.push("");
    }
    const ext = vscode.extensions.getExtension("mads-hartmann.bash-ide-vscode");
    if (ext) {
      const bashIdeSection = vscode.workspace.getConfiguration(
        "bashIde",
        textDocument,
      );
      if (bashIdeSection.get<string>("shellcheckPath") !== "") {
        output.push(
          "## Notes about Bash IDE extension\n",
          "- Bash IDE also provides ShellCheck integration, which overlaps with the ShellCheck extension. To disable ShellCheck integration in Bash IDE, set `bashIde.shellcheckPath` to an empty string.",
        );
        output.push("");
      }
    }

    const doc = await vscode.workspace.openTextDocument({
      language: "markdown",
      content: output.join("\n"),
    });
    await vscode.window.showTextDocument(doc, { preview: true });
  }

  private async disableCheckForLine(
    textDocument: vscode.TextDocument,
    ruleId: string,
    range: vscode.Range,
  ) {
    if (!this.isAllowedTextDocument(textDocument)) {
      return;
    }
    const targetLine = textDocument.lineAt(range.start.line);
    const indent = targetLine.text.substring(
      0,
      targetLine.firstNonWhitespaceCharacterIndex,
    );

    const textEdit = vscode.TextEdit.insert(
      new vscode.Position(
        range.start.line,
        targetLine.firstNonWhitespaceCharacterIndex,
      ),
      `# shellcheck disable=${ruleId}\n${indent}`,
    );

    const edit = new vscode.WorkspaceEdit();
    edit.set(textDocument.uri, [textEdit]);

    vscode.workspace.applyEdit(edit);
  }

  private async triggerLint(
    textDocument: vscode.TextDocument,
    extraCondition: (settings: ShellCheckSettings) => boolean = (_) => true,
  ) {
    // Checked before the settings are read, since reading them clears the
    // document's results.
    if (!this.isAllowedTextDocument(textDocument)) {
      return;
    }
    const key = textDocument.uri.toString();
    const held = this.lintHeldForFix.get(key);
    if (held) {
      // The run lints the text it opens, so the open event asks for nothing.
      if (held.opened) {
        held.requested = textDocument;
      }
      return;
    }
    if (this.clearedFiles.has(key)) {
      if (!isShownInEditor(textDocument.uri)) {
        return;
      }
      this.clearedFiles.delete(key);
    }

    const settings: ShellCheckSettings = await this.getSettings(textDocument);
    if (!extraCondition(settings)) {
      return;
    }

    const verdict = this.lintGate(textDocument, settings);
    if (verdict === "disabled") {
      this.setResultCollections(textDocument.uri);
      return;
    }
    if (verdict !== "lint") {
      return;
    }

    let delayer = this.delayers[key];
    if (!delayer) {
      delayer = new ThrottledDelayer<LintRun | undefined>(
        settings.trigger === RunTrigger.onType ? 250 : 0,
      );
      this.delayers[key] = delayer;
    }

    // Per call, not per delayer: the delayers outlive a configuration change,
    // so a delay baked in at creation would survive a runtime switch.
    delayer.trigger(
      () => this.runLint(textDocument, settings),
      lintDelay(settings),
    );
  }

  /** Returns the finished run, or undefined when it does not finish. */
  private async runLint(
    textDocument: vscode.TextDocument,
    settings: ShellCheckSettings,
  ): Promise<LintRun | undefined> {
    const statusKey = toolStatusKey(settings);
    const toolStatus = this.toolStatusByPath.get(statusKey);
    if (!toolStatus) {
      // The configuration changed while this run sat in the delayer, which
      // dropped the tool status it was queued against. Every open document is
      // re-linted on that change, so there is nothing to salvage here.
      return;
    }
    if (!toolStatus.ok) {
      return Promise.reject(toolStatus.reason);
    }
    const executable = settings.executable;
    const parser = createParser(textDocument, {
      toolVersion: toolStatus.version,
      enableQuickFix: settings.enableQuickFix,
    });
    let args = ["-f", parser.outputFormat];
    if (settings.exclude.length) {
      args = args.concat(["-e", settings.exclude.join(",")]);
    }

    // https://github.com/timonwong/vscode-shellcheck/issues/43
    // We should explicit set shellname based on file extension name
    const shellDialect = shellDialectForUri(textDocument.uri);
    if (shellDialect) {
      // shellcheck args: specify dialect (sh, bash, dash, ksh)
      args = args.concat(["-s", shellDialect]);
    }

    if (settings.customArgs.length) {
      args = args.concat(settings.customArgs);
    }

    args.push("-"); // Use stdin for shellcheck

    let lintResult: LintResult;
    let version: number;
    let text: string;
    try {
      const runner = await this.runtimeManager.getRunner();
      // The wasm runtime reads every file through workspace.fs, so it takes
      // no host path at all.
      const { cwd, mount } =
        settings.runtime === "wasm"
          ? {
              cwd: undefined,
              mount: await resolveDocumentMount(
                textDocument.uri,
                settings.useWorkspaceRootAsCwd,
              ),
            }
          : { cwd: await this.nativeWorkingDirectory(textDocument, settings) };
      this.watchRcfile(textDocument, settings, cwd);
      version = textDocument.version;
      text = textDocument.getText();
      lintResult = await runner.run({
        documentKey: textDocument.uri.toString(),
        executablePath: executable.path,
        args,
        stdin: text,
        cwd,
        mount,
        timeoutMs: settings.runTimeout * 1000,
      });
    } catch (error: any) {
      if (
        error instanceof RunnerDisposedError ||
        error instanceof RunSupersededError
      ) {
        // A newer run, or a newer runtime, owns this document now.
        return;
      }
      if (error instanceof RunTimeoutError) {
        // Says nothing about the executable, so its tool status stays.
        logging.warn("%s: %s", textDocument.uri.toString(), error.message);
        return;
      }
      if (error instanceof WasmRuntimeError) {
        // Never falls back to native: a silent switch of runtimes would hide
        // which one produced the diagnostics on screen.
        this.showWasmRuntimeError(error);
        return;
      }
      logging.debug("Unable to start shellcheck: %O", error);
      this.showShellCheckError(error, settings.runtime);
      this.toolStatusByPath.set(statusKey, toolStatusByError(error));
      return;
    }

    let result: ParseResult[] | null = null;
    logging.trace("shellcheck response: %s", lintResult.stdout);
    if (lintResult.stdout.length) {
      try {
        result = parser.parse(lintResult.stdout);
      } catch (error) {
        // An output format chosen in customArgs overrides the one asked for.
        logging.error("Unable to parse the ShellCheck output: %O", error);
        return;
      }
    }
    if (textDocument.isClosed) {
      // The run outlived its document, whose diagnostics the close handler
      // already cleared.
      return;
    }
    this.setResultCollections(textDocument.uri, { version, results: result });
    return { text, results: result ?? [], exitCode: lintResult.exitCode };
  }

  /** Only on the native runtime: the wasm runtime resolves `--rcfile` inside
   * its sandbox, out of a watcher's reach. */
  private watchRcfile(
    textDocument: vscode.TextDocument,
    settings: ShellCheckSettings,
    cwd: string | undefined,
  ) {
    const { rcfile } = parseRcArgs(settings.customArgs);
    if (rcfile === undefined || settings.runtime !== "native") {
      return;
    }
    // Without a cwd shellcheck inherits the extension host's, which
    // `resolvePath` falls back to as well.
    this.configFileWatcher.watchRcfile(
      vscode.Uri.file(nativeRuntime!.resolvePath(cwd ?? "", rcfile)),
      textDocument.uri,
    );
  }

  private async nativeWorkingDirectory(
    textDocument: vscode.TextDocument,
    settings: ShellCheckSettings,
  ): Promise<string | undefined> {
    return await nativeRuntime!.workingDirectory(
      textDocument,
      settings.useWorkspaceRootAsCwd,
    );
  }

  private setResultCollections(
    uri: vscode.Uri,
    linted?: { version: number; results: ParseResult[] | null },
  ) {
    if (!linted?.results?.length) {
      this.diagnosticCollection.delete(uri);
      this.codeActionCollection.delete(uri.toString());
      return;
    }

    const diagnostics = linted.results.map((result) => result.diagnostic);
    this.diagnosticCollection.set(uri, diagnostics);
    this.codeActionCollection.set(uri.toString(), {
      version: linted.version,
      results: linted.results,
    });
  }

  private async showShellCheckError(
    err: unknown,
    runtime: RuntimeKind,
  ): Promise<void> {
    await this.showFailureNotification(describeShellCheckError(err, runtime));
  }

  /** The wasm runtime never falls back to the native program, so the failure is
   * always logged but only shown once a session. */
  private async showWasmRuntimeError(error: WasmRuntimeError): Promise<void> {
    logging.error(
      "ShellCheck (wasm) failed: %s\n%s",
      error.message,
      error.detail,
    );
    const notification = this.wasmFailureNotifier.notificationFor(error);
    if (notification) {
      await this.showFailureNotification(notification);
    }
  }

  private async showFailureNotification(
    notification: FailureNotification,
  ): Promise<void> {
    try {
      const selected = await vscode.window.showErrorMessage(
        notification.message,
        ...notification.items,
      );
      await applyFailureEffect(
        effectOfSelection(selected?.action),
        this.failureActionHost,
      );
    } catch (error) {
      // Nobody awaits a notification, so a rejection here would go nowhere.
      logging.error("Unable to report a ShellCheck failure: %O", error);
    }
  }

  private readonly failureActionHost: FailureActionHost = {
    openUrl: async (url) => {
      await vscode.env.openExternal(vscode.Uri.parse(url));
    },
    showLog: () => {
      this.revealLog();
    },
    setRuntime: async (runtime) => {
      await vscode.workspace
        .getConfiguration("shellcheck")
        .update(
          ShellCheckSettings.keys.runtime,
          runtime,
          vscode.ConfigurationTarget.Global,
        );
    },
  };
}
