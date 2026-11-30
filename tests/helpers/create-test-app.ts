import { type App, createApp } from "@/app";
import { type Env, parseEnv } from "@/config/env";
import type { Database } from "@/db";
import { createLogger } from "@/lib/logger";
import { createTestDatabase } from "./test-database";

export type TestApp = {
  app: App;
  env: Env;
  database: Database;
  /** Every log line written while the app handled requests, parsed from JSON. */
  logs: Record<string, unknown>[];
  /** Closes the database. Call it in afterEach. */
  close: () => Promise<void>;
};

export type TestAppOptions = {
  env?: Record<string, string>;
  /** Replace the database, for example with one whose ping fails. */
  database?: Database;
};

/** Builds the app with test configuration, an empty migrated database, and a logger that collects lines. */
export async function createTestApp(
  options: TestAppOptions = {},
): Promise<TestApp> {
  const env = parseEnv({ NODE_ENV: "test", LOG_LEVEL: "info", ...options.env });
  const database = options.database ?? (await createTestDatabase());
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
  return {
    app: createApp({ env, logger, database }),
    env,
    database,
    logs,
    close: database.close,
  };
}
