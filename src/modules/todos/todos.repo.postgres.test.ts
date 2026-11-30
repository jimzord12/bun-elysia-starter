import { test } from "bun:test";
import { user } from "@/db/postgres/auth-schema";
import {
  createTestDatabase,
  testDialect,
} from "../../../tests/helpers/test-database";
import { describeTodosRepoContract } from "./todos.repo.contract";
import { createPostgresTodosRepo } from "./todos.repo.postgres";

if (testDialect === "postgres") {
  describeTodosRepoContract("postgres", async () => {
    const database = await createTestDatabase();
    if (database.dialect !== "postgres")
      throw new Error("expected the PostgreSQL test database");
    return {
      repo: createPostgresTodosRepo(database.db),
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
} else {
  test.skip("TodosRepo contract: postgres (run with DB_DIALECT=postgres)", () => {});
}
