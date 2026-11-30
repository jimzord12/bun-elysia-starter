/** Adds a few demo todos to the local database. Run `bun run db:migrate` first. */
import { loadEnv } from "@/config/env";
import { createDatabase } from "@/db";
import { createPostgresTodosRepo } from "@/modules/todos/todos.repo.postgres";
import { createSqliteTodosRepo } from "@/modules/todos/todos.repo.sqlite";

const env = loadEnv();
if (env.NODE_ENV === "production") {
  console.error("Refusing to seed a production database.");
  process.exit(1);
}

const database = createDatabase(env);
const repo =
  database.dialect === "postgres"
    ? createPostgresTodosRepo(database.db)
    : createSqliteTodosRepo(database.db);

const titles = [
  "Read docs/architecture.md",
  "Replace the todos module with your own",
  "Delete this seed data",
];
for (const title of titles) await repo.create({ title });
const first = (await repo.list({ limit: 1, offset: 0 }))[0];
if (first !== undefined) await repo.update(first.id, { completed: true });

await database.close();
console.log(`Seeded ${titles.length} todos (${env.DB_DIALECT}).`);
