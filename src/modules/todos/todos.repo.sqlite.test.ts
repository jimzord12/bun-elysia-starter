import { user } from "@/db/sqlite/auth-schema";
import { createSqliteDatabase } from "@/db/sqlite/client";
import { describeTodosRepoContract } from "./todos.repo.contract";
import { createSqliteTodosRepo } from "./todos.repo.sqlite";

describeTodosRepoContract("sqlite", async () => {
  const database = createSqliteDatabase(":memory:");
  await database.migrate();
  return {
    repo: createSqliteTodosRepo(database.db),
    createUser: async () => {
      const id = Bun.randomUUIDv7();
      await database.db
        .insert(user)
        .values({ id, name: "Test user", email: `${id}@example.test` });
      return id;
    },
    close: database.close,
  };
});
