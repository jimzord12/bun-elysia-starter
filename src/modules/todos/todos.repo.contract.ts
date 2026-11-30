import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import type { TodosRepo } from "./todos.repo";

/**
 * The behaviour every TodosRepo implementation must have. Each dialect's
 * test file calls this with its own way of creating an empty repo.
 */
export function describeTodosRepoContract(
  name: string,
  setup: () => Promise<{ repo: TodosRepo; close: () => Promise<void> }>,
): void {
  describe(`TodosRepo contract: ${name}`, () => {
    let repo: TodosRepo;
    let close: () => Promise<void>;

    beforeEach(async () => {
      ({ repo, close } = await setup());
    });
    afterEach(async () => {
      await close();
    });

    test("create stores a todo that findById returns unchanged", async () => {
      const created = await repo.create({ title: "Write the contract" });
      expect(created.completed).toBe(false);
      expect(created.createdAt).toEqual(created.updatedAt);
      expect(await repo.findById(created.id)).toEqual(created);
    });

    test("findById returns null for an unknown ID", async () => {
      expect(await repo.findById(Bun.randomUUIDv7())).toBeNull();
    });

    test("list returns todos in creation order", async () => {
      const first = await repo.create({ title: "first" });
      const second = await repo.create({ title: "second" });
      const third = await repo.create({ title: "third" });
      const listed = await repo.list({ limit: 10, offset: 0 });
      expect(listed.map((todo) => todo.id)).toEqual([
        first.id,
        second.id,
        third.id,
      ]);
    });

    test("list applies limit, offset and the completed filter together", async () => {
      const created = [];
      for (const title of ["a", "b", "c", "d", "e"])
        created.push(await repo.create({ title }));
      for (const todo of [created[0], created[2], created[4]]) {
        if (todo !== undefined) await repo.update(todo.id, { completed: true });
      }
      const page = await repo.list({ limit: 2, offset: 1, completed: true });
      expect(page.map((todo) => todo.title)).toEqual(["c", "e"]);
      const open = await repo.list({ limit: 10, offset: 0, completed: false });
      expect(open.map((todo) => todo.title)).toEqual(["b", "d"]);
    });

    test("update changes only the given fields and moves updatedAt forward", async () => {
      const created = await repo.create({ title: "before" });
      await Bun.sleep(2);
      const updated = await repo.update(created.id, { completed: true });
      expect(updated).toMatchObject({
        id: created.id,
        title: "before",
        completed: true,
      });
      expect(updated?.createdAt).toEqual(created.createdAt);
      expect(updated?.updatedAt.getTime()).toBeGreaterThan(
        created.updatedAt.getTime(),
      );
      expect(await repo.findById(created.id)).toEqual(updated);
    });

    test("update returns null for an unknown ID", async () => {
      expect(await repo.update(Bun.randomUUIDv7(), { title: "x" })).toBeNull();
    });

    test("delete removes the row and reports whether it existed", async () => {
      const created = await repo.create({ title: "temporary" });
      expect(await repo.delete(created.id)).toBe(true);
      expect(await repo.findById(created.id)).toBeNull();
      expect(await repo.delete(created.id)).toBe(false);
    });
  });
}
