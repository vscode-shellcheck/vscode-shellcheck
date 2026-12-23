// The build without Winston, on desktop too: nothing here uses what Winston adds,
// and it does not tree-shake.
import {
  ExtensionLogger,
  fromVscodeLogLevel,
  LOG_LEVELS,
  type LogLevel,
} from "@awalsh128/winston-vscode/dist/browser.js";
import * as vscode from "vscode";
import { formatLogMessage } from "../../platform/index.js";
import { Arguments, Logger } from "./types.js";

let channelLogger: ExtensionLogger | undefined;

/** Creates the ShellCheck output channel and sends the log to it. */
export function startLogging(
  context: vscode.ExtensionContext,
): vscode.LogOutputChannel {
  const logger = new ExtensionLogger({
    name: "ShellCheck",
    mapLevel: effectiveLevel,
  });
  channelLogger = logger;
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("shellcheck.logLevel")) {
        logger.setLevel(effectiveLevel(logger.outputChannel.logLevel));
      }
    }),
    {
      dispose: () => {
        channelLogger = undefined;
        logger.dispose();
      },
    },
  );
  return logger.outputChannel;
}

/** `shellcheck.logLevel` where the user set it, the channel's level otherwise. */
function effectiveLevel(channelLevel: vscode.LogLevel): LogLevel | "off" {
  const setting = vscode.workspace
    .getConfiguration("shellcheck")
    .inspect<string>("logLevel");
  const configured = setting?.workspaceValue ?? setting?.globalValue;
  switch (configured) {
    case undefined:
      return fromVscodeLogLevel(channelLevel);
    case "trace":
    case "debug":
    case "info":
    case "warn":
    case "off":
      return configured;
    case "none":
      return "off";
    default:
      return "error";
  }
}

function log(level: LogLevel, format: string, args: Arguments): void {
  if (
    !channelLogger ||
    channelLogger.silent ||
    !channelLogger.isLevelEnabled(level)
  ) {
    return;
  }
  const message = formatLogMessage(format, ...args);
  const channelLevel = fromVscodeLogLevel(channelLogger.outputChannel.logLevel);
  if (channelLevel === "off" || LOG_LEVELS[level] <= LOG_LEVELS[channelLevel]) {
    channelLogger[level](message);
  } else {
    // The channel drops lines below its own level, which an extension cannot
    // change, so a more verbose `shellcheck.logLevel` needs them raised to it.
    channelLogger[channelLevel](`[${level}] ${message}`);
  }
}

export function error(format: string, ...args: Arguments): void {
  log("error", format, args);
}

export function warn(format: string, ...args: Arguments): void {
  log("warn", format, args);
}

export function info(format: string, ...args: Arguments): void {
  log("info", format, args);
}

export function debug(format: string, ...args: Arguments): void {
  log("debug", format, args);
}

export function trace(format: string, ...args: Arguments): void {
  log("trace", format, args);
}

/** The module level log functions as a `Logger`, for code that takes one. */
export const logger: Logger = { trace, debug, info, warn, error };
