import { expect, test } from "bun:test";
import { createTestApp } from "../../../tests/helpers/create-test-app";

const get = (
  app: Awaited<ReturnType<typeof createTestApp>>["app"],
  path: string,
): Promise<Response> => app.handle(new Request(`http://localhost:3000${path}`));

test("every response carries the hardening headers, including errors", async () => {
  const { app, close } = await createTestApp();
  for (const path of ["/health", "/nope", "/v1/me"]) {
    const response = await get(app, path);
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    expect(response.headers.get("content-security-policy")).toContain(
      "default-src 'none'",
    );
  }
  await close();
});

test("the documentation page is exempt from the JSON-only content security policy", async () => {
  const { app, close } = await createTestApp();
  const response = await get(app, "/openapi");
  expect(response.headers.get("content-security-policy")).toBeNull();
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  await close();
});

test("HSTS is sent only in production", async () => {
  const development = await createTestApp();
  expect(
    (await get(development.app, "/health")).headers.get(
      "strict-transport-security",
    ),
  ).toBeNull();
  await development.close();

  const production = await createTestApp({
    env: { NODE_ENV: "production", BETTER_AUTH_SECRET: "x".repeat(32) },
  });
  expect(
    (await get(production.app, "/health")).headers.get(
      "strict-transport-security",
    ),
  ).toContain("max-age=");
  await production.close();
});
