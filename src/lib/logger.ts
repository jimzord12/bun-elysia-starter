import pino from "pino";

/** The logging interface the rest of the codebase depends on. */
export type Logger = Pick<
  pino.Logger,
  "fatal" | "error" | "warn" | "info" | "debug" | "trace"
> & {
  child(bindings: Record<string, unknown>): Logger;
};

export type LoggerOptions = {
  level: string;
  /** Receives each log line. Defaults to stdout. Tests pass a collector. */
  destination?: { write(line: string): void };
};

const REDACTED_PATHS = [
  "password",
  "*.password",
  "token",
  "*.token",
  "secret",
  "*.secret",
  "authorization",
  "cookie",
  "headers.authorization",
  "headers.cookie",
  'headers["set-cookie"]',
];

/** Creates the application logger: JSON lines on stdout, secrets redacted. */
export function createLogger(options: LoggerOptions): Logger {
  const config = {
    level: options.level,
    redact: { paths: REDACTED_PATHS, censor: "[redacted]" },
  };
  return options.destination === undefined
    ? pino(config)
    : pino(config, options.destination);
}
