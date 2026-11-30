import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { treaty } from "@elysia/eden";
import {
  type TestApp,
  createTestApp,
} from "../../../tests/helpers/create-test-app";

let context: TestApp;
let api: ReturnType<typeof treaty<TestApp["app"]>>;

beforeEach(async () => {
  context = await createTestApp();
  api = treaty(context.app);
});
afterEach(async () => {
  await context.close();
});

const raw = (path: string, init?: RequestInit): Promise<Response> =>
  context.app.handle(new Request(`http://localhost${path}`, init));

async function createTodo(title: string): Promise<string> {
  const { data, status } = await api.v1.todos.post({ title });
  if (status !== 201 || data === null)
    throw new Error(`could not create todo: ${status}`);
  return data.id;
}

describe("POST /v1/todos", () => {
  test("creates a todo and returns 201", async () => {
    const response = await raw("/v1/todos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "  Ship the template " }),
    });
    expect(response.status).toBe(201);
    const body = (await response.json()) as {
      id: string;
      createdAt: string;
      updatedAt: string;
    };
    expect(body).toMatchObject({
      title: "Ship the template",
      completed: false,
    });
    expect(body.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);
    expect(body.updatedAt).toBe(body.createdAt);
  });

  test("rejects a blank title with the shared validation error", async () => {
    const response = await raw("/v1/todos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "   " }),
    });
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({
      type: "about:blank#validation",
      errors: [{ path: "title" }],
      requestId: response.headers.get("x-request-id"),
    });
  });

  test("rejects a body of the wrong shape", async () => {
    const response = await raw("/v1/todos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: 42 }),
    });
    expect(response.status).toBe(422);
  });
});

describe("GET /v1/todos/:id", () => {
  test("returns the todo", async () => {
    const id = await createTodo("Read me");
    const { data, status } = await api.v1.todos({ id }).get();
    expect(status).toBe(200);
    expect(data).toMatchObject({ id, title: "Read me" });
  });

  test("returns 404 for an unknown ID", async () => {
    const response = await raw(`/v1/todos/${Bun.randomUUIDv7()}`);
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({
      type: "about:blank#todo-not-found",
      status: 404,
    });
  });

  test("returns 422 for an ID that is not a UUID", async () => {
    const response = await raw("/v1/todos/not-a-uuid");
    expect(response.status).toBe(422);
  });
});

describe("PATCH /v1/todos/:id", () => {
  test("updates only the given fields", async () => {
    const id = await createTodo("Original");
    const { data, status } = await api.v1
      .todos({ id })
      .patch({ completed: true });
    expect(status).toBe(200);
    expect(data).toMatchObject({ id, title: "Original", completed: true });
  });

  test("rejects a non-boolean completed value", async () => {
    const id = await createTodo("Original");
    const response = await raw(`/v1/todos/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ completed: "yes" }),
    });
    expect(response.status).toBe(422);
  });

  test("rejects an empty patch", async () => {
    const id = await createTodo("Original");
    const response = await raw(`/v1/todos/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    expect(response.status).toBe(422);
  });

  test("returns 404 for an unknown ID", async () => {
    const response = await raw(`/v1/todos/${Bun.randomUUIDv7()}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ completed: true }),
    });
    expect(response.status).toBe(404);
  });
});

describe("DELETE /v1/todos/:id", () => {
  test("returns 204 and the row is gone", async () => {
    const id = await createTodo("Temporary");
    const response = await raw(`/v1/todos/${id}`, { method: "DELETE" });
    expect(response.status).toBe(204);
    expect((await raw(`/v1/todos/${id}`)).status).toBe(404);
  });

  test("returns 404 for an unknown ID", async () => {
    const response = await raw(`/v1/todos/${Bun.randomUUIDv7()}`, {
      method: "DELETE",
    });
    expect(response.status).toBe(404);
  });
});

describe("GET /v1/todos", () => {
  type Page = {
    items: { id: string; title: string; completed: boolean }[];
    nextOffset: number | null;
  };
  const list = async (query = ""): Promise<Page> => {
    const response = await raw(`/v1/todos${query}`);
    expect(response.status).toBe(200);
    return (await response.json()) as Page;
  };

  test("an empty list returns no items and no next offset", async () => {
    expect(await list()).toEqual({ items: [], nextOffset: null });
  });

  test("the default page size is 25 and the maximum is 100", async () => {
    for (let index = 0; index < 30; index += 1)
      await createTodo(`todo ${index}`);
    const defaults = await list();
    expect(defaults.items).toHaveLength(25);
    expect(defaults.nextOffset).toBe(25);
    expect((await list("?limit=100")).items).toHaveLength(30);
    expect((await raw("/v1/todos?limit=101")).status).toBe(422);
  });

  test("a filtered traversal returns each matching todo once, in order", async () => {
    const completedTitles: string[] = [];
    for (let index = 0; index < 7; index += 1) {
      const id = await createTodo(`todo ${index}`);
      if (index % 2 === 0) {
        await api.v1.todos({ id }).patch({ completed: true });
        completedTitles.push(`todo ${index}`);
      }
    }
    const seen: string[] = [];
    let offset: number | null = 0;
    while (offset !== null) {
      const page: Page = await list(`?completed=true&limit=3&offset=${offset}`);
      seen.push(...page.items.map((todo) => todo.title));
      offset = page.nextOffset;
    }
    expect(seen).toEqual(completedTitles);
  });

  test("a partial final page, an exact-size final page and an offset past the end all end the traversal", async () => {
    for (let index = 0; index < 4; index += 1)
      await createTodo(`todo ${index}`);
    expect((await list("?limit=3&offset=3")).nextOffset).toBeNull();
    expect((await list("?limit=4")).nextOffset).toBeNull();
    expect(await list("?offset=99")).toEqual({ items: [], nextOffset: null });
  });

  test("on an exact-size filtered final page, later rows that fail the filter do not add a page", async () => {
    for (const title of ["a", "b"]) {
      const id = await createTodo(title);
      await api.v1.todos({ id }).patch({ completed: true });
    }
    await createTodo("later and not completed");
    const page = await list("?completed=true&limit=2");
    expect(page.items).toHaveLength(2);
    expect(page.nextOffset).toBeNull();
  });

  test.each([
    ["an empty limit", "?limit="],
    ["a fractional limit", "?limit=2.5"],
    ["a signed limit", "?limit=%2B5"],
    ["a negative limit", "?limit=-1"],
    ["a zero limit", "?limit=0"],
    ["whitespace around the limit", "?limit=%205"],
    ["a hexadecimal limit", "?limit=0x10"],
    ["an exponent limit", "?limit=1e2"],
    ["a repeated limit", "?limit=5&limit=5"],
    ["a repeated offset", "?offset=1&offset=2"],
    ["an offset above the safe integer range", "?offset=9007199254740992"],
    ["a completed value that is not a boolean", "?completed=yes"],
    ["a repeated completed filter", "?completed=true&completed=true"],
  ])("rejects %s", async (_name, query) => {
    const response = await raw(`/v1/todos${query}`);
    expect(response.status).toBe(422);
    const body = (await response.json()) as {
      type: string;
      errors: { path: string }[];
    };
    expect(body.type).toBe("about:blank#validation");
    expect(body.errors.length).toBeGreaterThan(0);
  });

  test("accepts leading zeros and the largest safe offset", async () => {
    await createTodo("only");
    expect((await list("?limit=005")).items).toHaveLength(1);
    expect(await list("?offset=9007199254740991")).toEqual({
      items: [],
      nextOffset: null,
    });
  });
});
