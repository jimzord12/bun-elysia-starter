import { SQL } from "bun";
import { drizzle } from "drizzle-orm/bun-sql";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import * as schema from "./schema";

const MIGRATIONS = `${import.meta.dir}/migrations`;

/** False until `bun run db:generate` has produced a first migration, which needs at least one table. */
const hasMigrations = (): Promise<boolean> =>
  Bun.file(`${MIGRATIONS}/meta/_journal.json`).exists();

/** Connects to PostgreSQL through Bun's built-in driver. `url` is a postgres:// connection string. */
export function createPostgresDatabase(url: string) {
  const client = new SQL(url);
  const db = drizzle({ client, schema });

  return {
    dialect: "postgres" as const,
    db,
    /** Throws when the database cannot answer a query. */
    ping: async (): Promise<void> => {
      await client`select 1`;
    },
    /** Applies every migration that has not run yet. */
    migrate: async (): Promise<void> => {
      if (!(await hasMigrations())) return;
      await migrate(db, { migrationsFolder: MIGRATIONS });
    },
    close: async (): Promise<void> => {
      await client.close();
    },
  };
}

export type PostgresDatabase = ReturnType<typeof createPostgresDatabase>;
/**
 * The Drizzle handle a repo implementation takes.
 * @public
 */
export type PostgresDb = PostgresDatabase["db"];
