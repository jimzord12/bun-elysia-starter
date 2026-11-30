import { sql } from "drizzle-orm";
import { type Database, createDatabase } from "@/db";

const DEFAULT_TEST_URL =
  "postgres://postgres:postgres@localhost:54320/app_test";

/**
 * Which dialect the suite runs on. Set DB_DIALECT=postgres to run it against PostgreSQL.
 * @public
 */
export const testDialect: "sqlite" | "postgres" =
  Bun.env["DB_DIALECT"] === "postgres" ? "postgres" : "sqlite";

/**
 * A migrated, empty database for one test.
 * SQLite: a fresh in-memory database. PostgreSQL: the shared test database with every table emptied.
 */
export async function createTestDatabase(): Promise<Database> {
  if (testDialect === "sqlite") {
    const database = createDatabase({
      DB_DIALECT: "sqlite",
      DATABASE_URL: ":memory:",
    });
    await database.migrate();
    return database;
  }

  const url = Bun.env["TEST_DATABASE_URL"] ?? DEFAULT_TEST_URL;
  const database = createDatabase({
    DB_DIALECT: "postgres",
    DATABASE_URL: url,
  });
  try {
    await database.ping();
  } catch (error) {
    throw new Error(
      `DB_DIALECT=postgres but no database answered at ${new URL(url).host}. ` +
        "Start it with `docker compose up -d --wait`, or set TEST_DATABASE_URL.",
      { cause: error },
    );
  }
  await database.migrate();
  if (database.dialect === "postgres") {
    const tables = await database.db.execute<{ tablename: string }>(
      sql`select tablename from pg_tables where schemaname = 'public'`,
    );
    for (const { tablename } of tables) {
      await database.db.execute(
        sql`truncate table ${sql.identifier(tablename)} restart identity cascade`,
      );
    }
  }
  return database;
}
