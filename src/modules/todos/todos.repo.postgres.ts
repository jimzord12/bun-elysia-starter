import { and, asc, eq } from "drizzle-orm";
import type { PostgresDb } from "@/db/postgres/client";
import { todos } from "@/db/postgres/schema";
import type { Todo, TodoPatch, TodosRepo } from "./todos.repo";

/** Matches one todo only when it belongs to the given user. */
const owned = (userId: string, id: string) =>
  and(eq(todos.userId, userId), eq(todos.id, id));

export function createPostgresTodosRepo(db: PostgresDb): TodosRepo {
  return {
    async create({ userId, title }) {
      const now = new Date();
      const todo: Todo = {
        id: Bun.randomUUIDv7(),
        userId,
        title,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      await db.insert(todos).values(todo);
      return todo;
    },

    async findById(userId, id) {
      const rows = await db
        .select()
        .from(todos)
        .where(owned(userId, id))
        .limit(1);
      return rows[0] ?? null;
    },

    async list({ userId, limit, offset, completed }) {
      return db
        .select()
        .from(todos)
        .where(
          and(
            eq(todos.userId, userId),
            completed === undefined
              ? undefined
              : eq(todos.completed, completed),
          ),
        )
        .orderBy(asc(todos.id))
        .limit(limit)
        .offset(offset);
    },

    async update(userId, id, patch: TodoPatch) {
      const rows = await db
        .update(todos)
        .set({
          ...(patch.title === undefined ? {} : { title: patch.title }),
          ...(patch.completed === undefined
            ? {}
            : { completed: patch.completed }),
          updatedAt: new Date(),
        })
        .where(owned(userId, id))
        .returning();
      return rows[0] ?? null;
    },

    async delete(userId, id) {
      const rows = await db
        .delete(todos)
        .where(owned(userId, id))
        .returning({ id: todos.id });
      return rows.length > 0;
    },
  };
}
