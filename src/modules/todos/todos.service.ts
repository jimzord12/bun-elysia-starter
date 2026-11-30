import { type Result, err, ok } from "@/lib/result";
import type { Todo, TodoListQuery, TodoPatch, TodosRepo } from "./todos.repo";

export type TodoNotFound = { readonly type: "not_found" };
export type TodoInvalidTitle = {
  readonly type: "invalid_title";
  readonly message: string;
};

export type TodoPage = {
  readonly items: Todo[];
  /** The offset of the next page, or null when this page is the last. */
  readonly nextOffset: number | null;
};

const notFound: TodoNotFound = { type: "not_found" };

function cleanTitle(title: string): Result<string, TodoInvalidTitle> {
  const trimmed = title.trim();
  return trimmed === ""
    ? err({
        type: "invalid_title",
        message: "Title must contain visible characters.",
      })
    : ok(trimmed);
}

/** Business rules for todos. Every operation acts for one user and sees only that user's todos. */
export function createTodosService({ repo }: { repo: TodosRepo }) {
  return {
    async create(
      userId: string,
      input: { title: string },
    ): Promise<Result<Todo, TodoInvalidTitle>> {
      const title = cleanTitle(input.title);
      if (!title.ok) return title;
      return ok(await repo.create({ userId, title: title.value }));
    },

    async list(query: TodoListQuery): Promise<TodoPage> {
      // One extra row tells us whether another page exists without a count query.
      const rows = await repo.list({ ...query, limit: query.limit + 1 });
      const items = rows.slice(0, query.limit);
      return {
        items,
        nextOffset:
          rows.length > query.limit ? query.offset + items.length : null,
      };
    },

    async get(userId: string, id: string): Promise<Result<Todo, TodoNotFound>> {
      const todo = await repo.findById(userId, id);
      return todo === null ? err(notFound) : ok(todo);
    },

    async update(
      userId: string,
      id: string,
      patch: TodoPatch,
    ): Promise<Result<Todo, TodoNotFound | TodoInvalidTitle>> {
      let title: string | undefined;
      if (patch.title !== undefined) {
        const cleaned = cleanTitle(patch.title);
        if (!cleaned.ok) return cleaned;
        title = cleaned.value;
      }
      const todo = await repo.update(userId, id, {
        ...(title === undefined ? {} : { title }),
        ...(patch.completed === undefined
          ? {}
          : { completed: patch.completed }),
      });
      return todo === null ? err(notFound) : ok(todo);
    },

    async remove(
      userId: string,
      id: string,
    ): Promise<Result<null, TodoNotFound>> {
      return (await repo.delete(userId, id)) ? ok(null) : err(notFound);
    },
  };
}

export type TodosService = ReturnType<typeof createTodosService>;
