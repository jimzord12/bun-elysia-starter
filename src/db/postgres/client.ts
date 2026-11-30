import { SQL } from "bun";
import { drizzle } from "drizzle-orm/bun-sql";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import * as schema from "./schema";

const MIGRATIONS = `${import.meta.dir}/migrations`;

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
      await migrate(db, { migrationsFolder: MIGRATIONS });
    },
    close: async (): Promise<void> => {
      await client.close();
    },
  };
}

export type PostgresDatabase = ReturnType<typeof createPostgresDatabase>;
export type PostgresDb = PostgresDatabase["db"];
