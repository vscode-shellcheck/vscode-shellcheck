export type Arguments = unknown[];

export interface Logger {
  trace(format: string, ...data: Arguments): void;
  debug(format: string, ...data: Arguments): void;
  info(format: string, ...data: Arguments): void;
  warn(format: string, ...data: Arguments): void;
  error(format: string, ...data: Arguments): void;
}
