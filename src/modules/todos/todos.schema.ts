import { z } from "zod";
import type { FieldIssue } from "@/lib/errors";
import { type Result, err, ok } from "@/lib/result";
import type { Todo, TodoListQuery } from "./todos.repo";

export const todoDto = z.object({
  id: z.uuid(),
  title: z.string(),
  completed: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type TodoDto = z.infer<typeof todoDto>;

export const todoPageDto = z.object({
  items: z.array(todoDto),
  nextOffset: z.number().int().nullable(),
});

export const todoParams = z.object({ id: z.uuid() });

export const createTodoBody = z.object({ title: z.string().max(200) });

export const updateTodoBody = z
  .object({
    title: z.string().max(200).optional(),
    completed: z.boolean().optional(),
  })
  .refine((body) => body.title !== undefined || body.completed !== undefined, {
    message: "Provide title, completed, or both.",
  });

export const toTodoDto = (todo: Todo): TodoDto => ({
  id: todo.id,
  title: todo.title,
  completed: todo.completed,
  createdAt: todo.createdAt.toISOString(),
  updatedAt: todo.updatedAt.toISOString(),
});

const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 100;

/** One optional value that must not be repeated. `?limit=1&limit=1` is rejected. */
const single = z.array(z.string()).max(1, "Must not be repeated.");

/** ASCII digits only, so signs, fractions, exponents, hex and whitespace are all rejected. */
const digits = (min: number, max: number, fallback: number) =>
  single.transform((values, context) => {
    const raw = values[0];
    if (raw === undefined) return fallback;
    if (
      !/^[0-9]+$/.test(raw) ||
      BigInt(raw) < BigInt(min) ||
      BigInt(raw) > BigInt(max)
    ) {
      context.addIssue({
        code: "custom",
        message: `Must be a whole number from ${min} to ${max}.`,
      });
      return z.NEVER;
    }
    return Number(raw);
  });

const listQuery = z.object({
  limit: digits(1, MAX_LIMIT, DEFAULT_LIMIT),
  offset: digits(0, Number.MAX_SAFE_INTEGER, 0),
  completed: single.transform((values, context) => {
    const raw = values[0];
    if (raw === undefined) return undefined;
    if (raw !== "true" && raw !== "false") {
      context.addIssue({ code: "custom", message: "Must be true or false." });
      return z.NEVER;
    }
    return raw === "true";
  }),
});

/**
 * Reads the list parameters from the raw query string. The framework's own
 * query parsing keeps only one value per name, which would hide repeats.
 */
export function parseTodoListQuery(
  url: URL,
): Result<Omit<TodoListQuery, "userId">, FieldIssue[]> {
  const parsed = listQuery.safeParse({
    limit: url.searchParams.getAll("limit"),
    offset: url.searchParams.getAll("offset"),
    completed: url.searchParams.getAll("completed"),
  });
  if (!parsed.success) {
    return err(
      parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }
  const { limit, offset, completed } = parsed.data;
  return ok({
    limit,
    offset,
    ...(completed === undefined ? {} : { completed }),
  });
}
