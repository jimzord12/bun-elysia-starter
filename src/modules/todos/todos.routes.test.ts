import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { treaty } from "@elysia/eden";
import {
  type TestUser,
  authRequest,
  signUp,
} from "../../../tests/helpers/auth";
import {
  type TestApp,
  createTestApp,
} from "../../../tests/helpers/create-test-app";

let context: TestApp;
let user: TestUser;
let api: ReturnType<typeof treaty<TestApp["app"]>>;

beforeEach(async () => {
  context = await createTestApp();
  user = await signUp(context.app);
  api = treaty(context.app, { headers: { cookie: user.cookie } });
});
afterEach(async () => {
  await context.close();
});

/** A raw request as the signed-in user, or as `as` when given, or anonymous when `as` is null. */
const raw = (
  path: string,
  init: RequestInit = {},
  as: TestUser | null = user,
): Promise<Response> =>
  context.app.handle(
    new Request(`http://localhost:3000${path}`, {
      ...init,
      headers: {
        ...(init.headers as Record<string, string> | undefined),
        ...(as === null ? {} : { cookie: as.cookie }),
      },
    }),
  );

async function createTodo(title: string, as: TestUser = user): Promise<string> {
  const response = await raw(
    "/v1/todos",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title }),
    },
    as,
  );
  if (response.status !== 201)
    throw new Error(`could not create todo: ${response.status}`);
  const body = (await response.json()) as { id: string };
  return body.id;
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

describe("authentication and ownership", () => {
  test.each([
    ["POST /v1/todos", "/v1/todos", "POST"],
    ["GET /v1/todos", "/v1/todos", "GET"],
    ["GET /v1/todos/:id", `/v1/todos/${Bun.randomUUIDv7()}`, "GET"],
    ["PATCH /v1/todos/:id", `/v1/todos/${Bun.randomUUIDv7()}`, "PATCH"],
    ["DELETE /v1/todos/:id", `/v1/todos/${Bun.randomUUIDv7()}`, "DELETE"],
  ])("%s returns 401 without a session", async (_name, path, method) => {
    const response = await raw(
      path,
      {
        method,
        headers: { "content-type": "application/json" },
        body: method === "GET" || method === "DELETE" ? null : "{}",
      },
      null,
    );
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      type: "about:blank#unauthenticated",
    });
  });

  test("a second user gets 404 for someone else's todo, and the row is unchanged", async () => {
    const id = await createTodo("Mine");
    const other = await signUp(context.app);

    expect((await raw(`/v1/todos/${id}`, {}, other)).status).toBe(404);
    const patch = await raw(
      `/v1/todos/${id}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: "Stolen" }),
      },
      other,
    );
    expect(patch.status).toBe(404);
    expect(
      (await raw(`/v1/todos/${id}`, { method: "DELETE" }, other)).status,
    ).toBe(404);

    const mine = await raw(`/v1/todos/${id}`);
    expect(mine.status).toBe(200);
    expect(await mine.json()).toMatchObject({
      id,
      title: "Mine",
      completed: false,
    });
  });

  test("the list shows only the signed-in user's todos, across pages and filters", async () => {
    const other = await signUp(context.app);
    for (let index = 0; index < 3; index += 1) {
      await createTodo(`mine ${index}`);
      await createTodo(`theirs ${index}`, other);
    }
    const response = await raw("/v1/todos?limit=2");
    const page = (await response.json()) as {
      items: { title: string }[];
      nextOffset: number | null;
    };
    expect(page.items.map((todo) => todo.title)).toEqual(["mine 0", "mine 1"]);
    expect(page.nextOffset).toBe(2);

    const last = (await (
      await raw("/v1/todos?limit=2&offset=2")
    ).json()) as typeof page;
    expect(last.items.map((todo) => todo.title)).toEqual(["mine 2"]);
    expect(last.nextOffset).toBeNull();
  });

  test("on an exact-size final page, later rows owned by someone else do not add a page", async () => {
    await createTodo("a");
    await createTodo("b");
    const other = await signUp(context.app);
    await createTodo("later, but theirs", other);
    const page = (await (await raw("/v1/todos?limit=2")).json()) as {
      items: unknown[];
      nextOffset: number | null;
    };
    expect(page.items).toHaveLength(2);
    expect(page.nextOffset).toBeNull();
  });
});

describe("with the rest of the app", () => {
  test("deleting an account removes its todos", async () => {
    await createTodo("Will go with the account");
    expect(await context.countRows("todos")).toBe(1);
    const deleted = await authRequest(
      context.app,
      "/delete-user",
      { password: user.password },
      user.cookie,
    );
    expect(deleted.status).toBe(200);
    expect(await context.countRows("todos")).toBe(0);
  });

  test("the OpenAPI document describes the todo routes", async () => {
    const response = await raw("/openapi/json", {}, null);
    // The openapi feature is removable. Without it there is nothing to check.
    if (response.status === 404) return;
    type Operation = {
      requestBody?: {
        content: Record<
          string,
          { schema: { properties?: Record<string, unknown> } }
        >;
      };
      responses: Record<string, unknown>;
    };
    const document = (await response.json()) as {
      paths: Record<string, Record<string, Operation>>;
    };

    const create = document.paths["/v1/todos"]?.["post"];
    expect(
      Object.keys(
        create?.requestBody?.content["application/json"]?.schema.properties ??
          {},
      ),
    ).toEqual(["title"]);
    expect(Object.keys(create?.responses ?? {}).toSorted()).toEqual([
      "201",
      "401",
      "422",
    ]);
    expect(
      Object.keys(document.paths["/v1/todos/{id}"] ?? {}).toSorted(),
    ).toEqual(["delete", "get", "patch"]);
  });
});
