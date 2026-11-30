import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import type { TodosRepo } from "./todos.repo";

export type RepoFixture = {
  repo: TodosRepo;
  /** Inserts a user row and returns its ID. Todos need an owner that exists. */
  createUser: () => Promise<string>;
  close: () => Promise<void>;
};

/**
 * The behaviour every TodosRepo implementation must have. Each dialect's
 * test file calls this with its own way of creating an empty repo.
 */
export function describeTodosRepoContract(
  name: string,
  setup: () => Promise<RepoFixture>,
): void {
  describe(`TodosRepo contract: ${name}`, () => {
    let repo: TodosRepo;
    let close: () => Promise<void>;
    let owner: string;
    let stranger: string;

    beforeEach(async () => {
      const fixture = await setup();
      ({ repo, close } = fixture);
      owner = await fixture.createUser();
      stranger = await fixture.createUser();
    });
    afterEach(async () => {
      await close();
    });

    test("create stores a todo that findById returns unchanged", async () => {
      const created = await repo.create({
        userId: owner,
        title: "Write the contract",
      });
      expect(created.completed).toBe(false);
      expect(created.userId).toBe(owner);
      expect(created.createdAt).toEqual(created.updatedAt);
      expect(await repo.findById(owner, created.id)).toEqual(created);
    });

    test("findById returns null for an unknown ID", async () => {
      expect(await repo.findById(owner, Bun.randomUUIDv7())).toBeNull();
    });

    test("list returns the owner's todos in creation order", async () => {
      const first = await repo.create({ userId: owner, title: "first" });
      await repo.create({ userId: stranger, title: "someone else's" });
      const second = await repo.create({ userId: owner, title: "second" });
      const listed = await repo.list({ userId: owner, limit: 10, offset: 0 });
      expect(listed.map((todo) => todo.id)).toEqual([first.id, second.id]);
    });

    test("list applies limit, offset and the completed filter together", async () => {
      const created = [];
      for (const title of ["a", "b", "c", "d", "e"])
        created.push(await repo.create({ userId: owner, title }));
      for (const todo of [created[0], created[2], created[4]]) {
        if (todo !== undefined)
          await repo.update(owner, todo.id, { completed: true });
      }
      const page = await repo.list({
        userId: owner,
        limit: 2,
        offset: 1,
        completed: true,
      });
      expect(page.map((todo) => todo.title)).toEqual(["c", "e"]);
      const open = await repo.list({
        userId: owner,
        limit: 10,
        offset: 0,
        completed: false,
      });
      expect(open.map((todo) => todo.title)).toEqual(["b", "d"]);
    });

    test("update changes only the given fields and moves updatedAt forward", async () => {
      const created = await repo.create({ userId: owner, title: "before" });
      await Bun.sleep(2);
      const updated = await repo.update(owner, created.id, { completed: true });
      expect(updated).toMatchObject({
        id: created.id,
        title: "before",
        completed: true,
      });
      expect(updated?.createdAt).toEqual(created.createdAt);
      expect(updated?.updatedAt.getTime()).toBeGreaterThan(
        created.updatedAt.getTime(),
      );
      expect(await repo.findById(owner, created.id)).toEqual(updated);
    });

    test("update returns null for an unknown ID", async () => {
      expect(
        await repo.update(owner, Bun.randomUUIDv7(), { title: "x" }),
      ).toBeNull();
    });

    test("delete removes the row and reports whether it existed", async () => {
      const created = await repo.create({ userId: owner, title: "temporary" });
      expect(await repo.delete(owner, created.id)).toBe(true);
      expect(await repo.findById(owner, created.id)).toBeNull();
      expect(await repo.delete(owner, created.id)).toBe(false);
    });

    test("another user cannot read, change or delete a todo, and it stays intact", async () => {
      const created = await repo.create({ userId: owner, title: "private" });
      expect(await repo.findById(stranger, created.id)).toBeNull();
      expect(
        await repo.update(stranger, created.id, { title: "hijacked" }),
      ).toBeNull();
      expect(await repo.delete(stranger, created.id)).toBe(false);
      expect(await repo.findById(owner, created.id)).toEqual(created);
    });
  });
}
