import type { Env } from "@/config/env";
import {
  type PostgresDatabase,
  createPostgresDatabase,
} from "./postgres/client";
import { type SqliteDatabase, createSqliteDatabase } from "./sqlite/client";

/**
 * The active database. The template ships both dialects and chooses by
 * DB_DIALECT so that CI can test each one. A project keeps one: follow the
 * "choose the database" recipe in docs/template-guide.md, which removes this
 * switch and the unused folder.
 */
export type Database = PostgresDatabase | SqliteDatabase;

export function createDatabase(
  env: Pick<Env, "DB_DIALECT" | "DATABASE_URL">,
): Database {
  return env.DB_DIALECT === "postgres"
    ? createPostgresDatabase(env.DATABASE_URL)
    : createSqliteDatabase(env.DATABASE_URL);
}
