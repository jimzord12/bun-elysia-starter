import { type App, createApp } from "@/app";
import { type Env, parseEnv } from "@/config/env";
import { createLogger } from "@/lib/logger";

export type TestApp = {
  app: App;
  env: Env;
  /** Every log line written while the app handled requests, parsed from JSON. */
  logs: Record<string, unknown>[];
};

/** Builds the app with test configuration and a logger that collects lines instead of printing them. */
export function createTestApp(overrides: Record<string, string> = {}): TestApp {
  const env = parseEnv({ NODE_ENV: "test", LOG_LEVEL: "info", ...overrides });
  const logs: Record<string, unknown>[] = [];
  const logger = createLogger({
    level: env.LOG_LEVEL,
    destination: {
      write(line: string) {
        const parsed: unknown = JSON.parse(line);
        if (typeof parsed === "object" && parsed !== null)
          logs.push(Object.fromEntries(Object.entries(parsed)));
      },
    },
  });
  return { app: createApp({ env, logger }), env, logs };
}
