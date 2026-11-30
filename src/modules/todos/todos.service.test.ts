import { describe, expect, test } from "bun:test";
import type { Todo, TodosRepo } from "./todos.repo";
import { createTodosService } from "./todos.service";

const USER = "user-1";

/** An in-memory repo: the service tests need no database. */
function fakeRepo(): TodosRepo {
  const rows: Todo[] = [];
  let counter = 0;
  const indexOf = (userId: string, id: string): number =>
    rows.findIndex((todo) => todo.userId === userId && todo.id === id);
  return {
    async create({ userId, title }) {
      counter += 1;
      const now = new Date(counter);
      const todo: Todo = {
        id: String(counter).padStart(4, "0"),
        userId,
        title,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      rows.push(todo);
      return todo;
    },
    async findById(userId, id) {
      return rows[indexOf(userId, id)] ?? null;
    },
    async list({ userId, limit, offset, completed }) {
      return rows
        .filter(
          (todo) =>
            todo.userId === userId &&
            (completed === undefined || todo.completed === completed),
        )
        .slice(offset, offset + limit);
    },
    async update(userId, id, patch) {
      const index = indexOf(userId, id);
      const existing = rows[index];
      if (existing === undefined) return null;
      const updated: Todo = { ...existing, ...patch };
      rows[index] = updated;
      return updated;
    },
    async delete(userId, id) {
      const index = indexOf(userId, id);
      if (index === -1) return false;
      rows.splice(index, 1);
      return true;
    },
  };
}

describe("todos service", () => {
  test("create trims the title", async () => {
    const service = createTodosService({ repo: fakeRepo() });
    const result = await service.create(USER, { title: "  Buy milk  " });
    expect(result.ok && result.value.title).toBe("Buy milk");
  });

  test("create rejects a title with no visible characters", async () => {
    const service = createTodosService({ repo: fakeRepo() });
    const result = await service.create(USER, { title: "   " });
    expect(result).toMatchObject({
      ok: false,
      error: { type: "invalid_title" },
    });
  });

  test("list reports the next offset only when another page exists", async () => {
    const service = createTodosService({ repo: fakeRepo() });
    for (const title of ["a", "b", "c"]) await service.create(USER, { title });

    const first = await service.list({ userId: USER, limit: 2, offset: 0 });
    expect(first.items.map((todo) => todo.title)).toEqual(["a", "b"]);
    expect(first.nextOffset).toBe(2);

    const last = await service.list({ userId: USER, limit: 2, offset: 2 });
    expect(last.items.map((todo) => todo.title)).toEqual(["c"]);
    expect(last.nextOffset).toBeNull();

    const exact = await service.list({ userId: USER, limit: 3, offset: 0 });
    expect(exact.items).toHaveLength(3);
    expect(exact.nextOffset).toBeNull();
  });

  test("get, update and remove report not_found for an unknown ID", async () => {
    const service = createTodosService({ repo: fakeRepo() });
    const notFound = { ok: false, error: { type: "not_found" } } as const;
    expect(await service.get(USER, "nope")).toEqual(notFound);
    expect(await service.update(USER, "nope", { completed: true })).toEqual(
      notFound,
    );
    expect(await service.remove(USER, "nope")).toEqual(notFound);
  });

  test("update rejects a blank title before touching storage", async () => {
    const service = createTodosService({ repo: fakeRepo() });
    const created = await service.create(USER, { title: "keep me" });
    if (!created.ok) throw new Error("setup failed");
    const result = await service.update(USER, created.value.id, { title: " " });
    expect(result).toMatchObject({
      ok: false,
      error: { type: "invalid_title" },
    });
    expect(await service.get(USER, created.value.id)).toMatchObject({
      ok: true,
      value: { title: "keep me" },
    });
  });
});
