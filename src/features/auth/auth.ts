import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import type { Env } from "@/config/env";
import type { Database } from "@/db";
import * as postgresSchema from "@/db/postgres/auth-schema";
import * as sqliteSchema from "@/db/sqlite/auth-schema";
import type { Logger } from "@/lib/logger";
import { schemaOptions } from "./options";

export const AUTH_BASE_PATH = "/api/auth";

export type AuthDeps = {
  database: Database;
  env: Pick<Env, "APP_URL" | "BETTER_AUTH_SECRET" | "CORS_ORIGINS">;
  logger: Logger;
};

/** Builds the better-auth instance on the active database. Sessions are cookies; sign-up is email and password. */
export function createAuth({ database, env, logger }: AuthDeps) {
  const adapter =
    database.dialect === "postgres"
      ? drizzleAdapter(database.db, { provider: "pg", schema: postgresSchema })
      : drizzleAdapter(database.db, {
          provider: "sqlite",
          schema: sqliteSchema,
        });

  return betterAuth({
    ...schemaOptions,
    database: adapter,
    basePath: AUTH_BASE_PATH,
    baseURL: env.APP_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: env.CORS_ORIGINS,
    logger: {
      log(level, message, ...details) {
        logger[level]({ details }, `auth: ${message}`);
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
