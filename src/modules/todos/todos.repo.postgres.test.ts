import { test } from "bun:test";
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
      close: database.close,
    };
  });
} else {
  test.skip("TodosRepo contract: postgres (run with DB_DIALECT=postgres)", () => {});
}
