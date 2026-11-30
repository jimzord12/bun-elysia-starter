import { createSqliteDatabase } from "@/db/sqlite/client";
import { describeTodosRepoContract } from "./todos.repo.contract";
import { createSqliteTodosRepo } from "./todos.repo.sqlite";

describeTodosRepoContract("sqlite", async () => {
  const database = createSqliteDatabase(":memory:");
  await database.migrate();
  return { repo: createSqliteTodosRepo(database.db), close: database.close };
});
