import type { Database } from "@/db";
import { createPostgresTodosRepo } from "./todos.repo.postgres";
import { createSqliteTodosRepo } from "./todos.repo.sqlite";
import { todosRoutes } from "./todos.routes";
import { createTodosService } from "./todos.service";

/** The todos module, wired to whichever database is active. */
export function todosModule({ database }: { database: Database }) {
  const repo =
    database.dialect === "postgres"
      ? createPostgresTodosRepo(database.db)
      : createSqliteTodosRepo(database.db);
  return todosRoutes(createTodosService({ repo }));
}
