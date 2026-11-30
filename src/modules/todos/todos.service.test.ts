import { describe, expect, test } from "bun:test";
import type { Todo, TodosRepo } from "./todos.repo";
import { createTodosService } from "./todos.service";

/** An in-memory repo: the service tests need no database. */
function fakeRepo(): TodosRepo {
  const rows: Todo[] = [];
  let counter = 0;
  return {
    async create({ title }) {
      counter += 1;
      const now = new Date(counter);
      const todo: Todo = {
        id: String(counter).padStart(4, "0"),
        title,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      rows.push(todo);
      return todo;
    },
    async findById(id) {
      return rows.find((todo) => todo.id === id) ?? null;
    },
    async list({ limit, offset, completed }) {
      return rows
        .filter(
          (todo) => completed === undefined || todo.completed === completed,
        )
        .slice(offset, offset + limit);
    },
    async update(id, patch) {
      const index = rows.findIndex((todo) => todo.id === id);
      const existing = rows[index];
      if (existing === undefined) return null;
      const updated: Todo = { ...existing, ...patch };
      rows[index] = updated;
      return updated;
    },
    async delete(id) {
      const index = rows.findIndex((todo) => todo.id === id);
      if (index === -1) return false;
      rows.splice(index, 1);
      return true;
    },
  };
}

describe("todos service", () => {
  test("create trims the title", async () => {
    const service = createTodosService({ repo: fakeRepo() });
    const result = await service.create({ title: "  Buy milk  " });
    expect(result.ok && result.value.title).toBe("Buy milk");
  });

  test("create rejects a title with no visible characters", async () => {
    const service = createTodosService({ repo: fakeRepo() });
    const result = await service.create({ title: "   " });
    expect(result).toMatchObject({
      ok: false,
      error: { type: "invalid_title" },
    });
  });

  test("list reports the next offset only when another page exists", async () => {
    const service = createTodosService({ repo: fakeRepo() });
    for (const title of ["a", "b", "c"]) await service.create({ title });

    const first = await service.list({ limit: 2, offset: 0 });
    expect(first.items.map((todo) => todo.title)).toEqual(["a", "b"]);
    expect(first.nextOffset).toBe(2);

    const last = await service.list({ limit: 2, offset: 2 });
    expect(last.items.map((todo) => todo.title)).toEqual(["c"]);
    expect(last.nextOffset).toBeNull();

    const exact = await service.list({ limit: 3, offset: 0 });
    expect(exact.items).toHaveLength(3);
    expect(exact.nextOffset).toBeNull();
  });

  test("get, update and remove report not_found for an unknown ID", async () => {
    const service = createTodosService({ repo: fakeRepo() });
    expect(await service.get("nope")).toEqual({
      ok: false,
      error: { type: "not_found" },
    });
    expect(await service.update("nope", { completed: true })).toEqual({
      ok: false,
      error: { type: "not_found" },
    });
    expect(await service.remove("nope")).toEqual({
      ok: false,
      error: { type: "not_found" },
    });
  });

  test("update rejects a blank title before touching storage", async () => {
    const service = createTodosService({ repo: fakeRepo() });
    const created = await service.create({ title: "keep me" });
    if (!created.ok) throw new Error("setup failed");
    const result = await service.update(created.value.id, { title: " " });
    expect(result).toMatchObject({
      ok: false,
      error: { type: "invalid_title" },
    });
    expect(await service.get(created.value.id)).toMatchObject({
      ok: true,
      value: { title: "keep me" },
    });
  });
});
