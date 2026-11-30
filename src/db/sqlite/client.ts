import { Database as SqliteFile } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "./schema";

const MIGRATIONS = `${import.meta.dir}/migrations`;

/** False until `bun run db:generate` has produced a first migration, which needs at least one table. */
const hasMigrations = (): Promise<boolean> =>
  Bun.file(`${MIGRATIONS}/meta/_journal.json`).exists();

/** Opens a SQLite database. `path` is a file path, or `:memory:` for a throwaway database. */
export function createSqliteDatabase(path: string) {
  const client = new SqliteFile(path, { create: true });
  client.run("PRAGMA foreign_keys = ON");
  if (path !== ":memory:") client.run("PRAGMA journal_mode = WAL");
  const db = drizzle({ client, schema });

  return {
    dialect: "sqlite" as const,
    db,
    /** Throws when the database cannot answer a query. */
    ping: async (): Promise<void> => {
      client.query("select 1").get();
    },
    /** Applies every migration that has not run yet. */
    migrate: async (): Promise<void> => {
      if (!(await hasMigrations())) return;
      migrate(db, { migrationsFolder: MIGRATIONS });
    },
    close: async (): Promise<void> => {
      client.close();
    },
  };
}

export type SqliteDatabase = ReturnType<typeof createSqliteDatabase>;
/**
 * The Drizzle handle a repo implementation takes.
 * @public
 */
export type SqliteDb = SqliteDatabase["db"];
