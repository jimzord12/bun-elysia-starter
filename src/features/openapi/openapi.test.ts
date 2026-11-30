import { expect, test } from "bun:test";
import { createTestApp } from "../../../tests/helpers/create-test-app";

type Schema = { properties?: Record<string, unknown> };
type Operation = {
  responses: Record<string, { content?: Record<string, { schema: Schema }> }>;
};
type Document = {
  openapi: string;
  paths: Record<string, Record<string, Operation>>;
};

const get = (
  app: Awaited<ReturnType<typeof createTestApp>>["app"],
  path: string,
): Promise<Response> => app.handle(new Request(`http://localhost:3000${path}`));

// These tests use only the always-on health routes, so they survive the removal of any other feature or module.

test("the document is generated from the routes' Zod schemas, including declared errors", async () => {
  const { app, close } = await createTestApp();
  const response = await get(app, "/openapi/json");
  expect(response.status).toBe(200);
  const document = (await response.json()) as Document;
  expect(document.openapi).toMatch(/^3\./);

  const ready = document.paths["/ready"]?.["get"];
  expect(Object.keys(ready?.responses ?? {}).toSorted()).toEqual([
    "200",
    "503",
  ]);
  expect(
    Object.keys(
      ready?.responses["200"]?.content?.["application/json"]?.schema
        .properties ?? {},
    ),
  ).toEqual(["status"]);
  expect(
    Object.keys(
      ready?.responses["503"]?.content?.["application/json"]?.schema
        .properties ?? {},
    ),
  ).toContain("requestId");
  await close();
});

test("endpoints mounted outside the route schemas are left out", async () => {
  const { app, close } = await createTestApp();
  const document = (await (await get(app, "/openapi/json")).json()) as Document;
  expect(
    Object.keys(document.paths).filter((path) => path.startsWith("/api/")),
  ).toEqual([]);
  await close();
});

test("the UI page is served as HTML", async () => {
  const { app, close } = await createTestApp();
  const response = await get(app, "/openapi");
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/html");
  // The page loads scripts, so it must not carry the JSON-only policy.
  expect(response.headers.get("content-security-policy")).toBeNull();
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
