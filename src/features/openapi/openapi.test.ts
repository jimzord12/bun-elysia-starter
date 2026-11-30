import { expect, test } from "bun:test";
import { createTestApp } from "../../../tests/helpers/create-test-app";

type Operation = {
  requestBody?: {
    content: Record<
      string,
      { schema: { properties?: Record<string, unknown> } }
    >;
  };
  responses: Record<
    string,
    {
      content?: Record<
        string,
        { schema: { properties?: Record<string, unknown> } }
      >;
    }
  >;
};
type Document = {
  openapi: string;
  paths: Record<string, Record<string, Operation>>;
};

const get = (
  app: Awaited<ReturnType<typeof createTestApp>>["app"],
  path: string,
): Promise<Response> => app.handle(new Request(`http://localhost:3000${path}`));

test("the document describes the todo routes with real schemas", async () => {
  const { app, close } = await createTestApp();
  const response = await get(app, "/openapi/json");
  expect(response.status).toBe(200);
  const document = (await response.json()) as Document;
  expect(document.openapi).toMatch(/^3\./);

  const create = document.paths["/v1/todos"]?.["post"];
  expect(
    Object.keys(
      create?.requestBody?.content["application/json"]?.schema.properties ?? {},
    ),
  ).toEqual(["title"]);
  expect(Object.keys(create?.responses ?? {}).toSorted()).toEqual([
    "201",
    "401",
    "422",
  ]);
  expect(
    Object.keys(
      create?.responses["201"]?.content?.["application/json"]?.schema
        .properties ?? {},
    ),
  ).toEqual(["id", "title", "completed", "createdAt", "updatedAt"]);
  expect(
    Object.keys(
      create?.responses["422"]?.content?.["application/json"]?.schema
        .properties ?? {},
    ),
  ).toContain("requestId");

  expect(
    Object.keys(document.paths["/v1/todos/{id}"] ?? {}).toSorted(),
  ).toEqual(["delete", "get", "patch"]);
  expect(document.paths["/v1/me"]).toBeDefined();
  await close();
});

test("better-auth's own endpoints are left out of the document", async () => {
  const { app, close } = await createTestApp();
  const document = (await (await get(app, "/openapi/json")).json()) as Document;
  expect(
    Object.keys(document.paths).filter((path) => path.startsWith("/api/auth")),
  ).toEqual([]);
  await close();
});

test("the UI page is served as HTML", async () => {
  const { app, close } = await createTestApp();
  const response = await get(app, "/openapi");
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/html");
  await close();
});

test("the document is off in production by default and on when asked", async () => {
  const production = {
    NODE_ENV: "production",
    BETTER_AUTH_SECRET: "x".repeat(32),
  };
  const off = await createTestApp({ env: production });
  expect((await get(off.app, "/openapi/json")).status).toBe(404);
  await off.close();

  const on = await createTestApp({
    env: { ...production, OPENAPI_ENABLED: "true" },
  });
  expect((await get(on.app, "/openapi/json")).status).toBe(200);
  await on.close();
});
