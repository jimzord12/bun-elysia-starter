import type { Database } from "@/db";
import type { AuthGuard } from "@/features/auth";
import { createPostgresTodosRepo } from "./todos.repo.postgres";
import { createSqliteTodosRepo } from "./todos.repo.sqlite";
import { todosRoutes } from "./todos.routes";
import { createTodosService } from "./todos.service";

/** The todos module, wired to whichever database is active. Its routes sit behind the auth guard. */
export function todosModule({
  database,
  guard,
}: {
  database: Database;
  guard: AuthGuard;
}) {
  const repo =
    database.dialect === "postgres"
      ? createPostgresTodosRepo(database.db)
      : createSqliteTodosRepo(database.db);
  return todosRoutes(createTodosService({ repo }), guard);
}
