import { and, asc, eq } from "drizzle-orm";
import type { PostgresDb } from "@/db/postgres/client";
import { todos } from "@/db/postgres/schema";
import type { Todo, TodoPatch, TodosRepo } from "./todos.repo";

export function createPostgresTodosRepo(db: PostgresDb): TodosRepo {
  return {
    async create({ title }) {
      const now = new Date();
      const todo: Todo = {
        id: Bun.randomUUIDv7(),
        title,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      await db.insert(todos).values(todo);
      return todo;
    },

    async findById(id) {
      const rows = await db
        .select()
        .from(todos)
        .where(eq(todos.id, id))
        .limit(1);
      return rows[0] ?? null;
    },

    async list({ limit, offset, completed }) {
      return db
        .select()
        .from(todos)
        .where(
          and(
            completed === undefined
              ? undefined
              : eq(todos.completed, completed),
          ),
        )
        .orderBy(asc(todos.id))
        .limit(limit)
        .offset(offset);
    },

    async update(id, patch: TodoPatch) {
      const rows = await db
        .update(todos)
        .set({
          ...(patch.title === undefined ? {} : { title: patch.title }),
          ...(patch.completed === undefined
            ? {}
            : { completed: patch.completed }),
          updatedAt: new Date(),
        })
        .where(eq(todos.id, id))
        .returning();
      return rows[0] ?? null;
    },

    async delete(id) {
      const rows = await db
        .delete(todos)
        .where(eq(todos.id, id))
        .returning({ id: todos.id });
      return rows.length > 0;
    },
  };
}
