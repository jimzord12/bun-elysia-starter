import { expect, test } from "bun:test";
import { Elysia } from "elysia";
import { createTestApp } from "../../../tests/helpers/create-test-app";
import { rateLimitFeature } from "./index";

const get = (
  app: Awaited<ReturnType<typeof createTestApp>>["app"],
  path: string,
  headers = {},
): Promise<Response> =>
  app.handle(new Request(`http://localhost:3000${path}`, { headers }));

// "/anything" is an unknown route. The limiter runs before routing, so it counts all the same,
// and the tests need no other feature or module.

test("requests over the limit get 429 problem details with Retry-After", async () => {
  const { app, close } = await createTestApp({ env: { RATE_LIMIT_MAX: "3" } });
  for (let index = 0; index < 3; index += 1) {
    expect((await get(app, "/anything")).status).toBe(404);
  }
  const limited = await get(app, "/anything");
  expect(limited.status).toBe(429);
  expect(limited.headers.get("content-type")).toContain(
    "application/problem+json",
  );
  expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
  expect(await limited.json()).toMatchObject({
    type: "about:blank#rate-limited",
    status: 429,
    requestId: limited.headers.get("x-request-id"),
  });
  await close();
});

test("responses report the limit and what is left", async () => {
  const { app, close } = await createTestApp({ env: { RATE_LIMIT_MAX: "5" } });
  const response = await get(app, "/anything");
  expect(response.headers.get("ratelimit-limit")).toBe("5");
  expect(response.headers.get("ratelimit-remaining")).toBe("4");
  await close();
});

test("health checks are never limited", async () => {
  const { app, close } = await createTestApp({ env: { RATE_LIMIT_MAX: "1" } });
  for (let index = 0; index < 5; index += 1) {
    expect((await get(app, "/health")).status).toBe(200);
  }
  await close();
});

test("behind a trusted proxy, each forwarded client has its own limit", async () => {
  const { app, close } = await createTestApp({
    env: { RATE_LIMIT_MAX: "1", TRUST_PROXY: "true" },
  });
  expect(
    (await get(app, "/anything", { "x-forwarded-for": "203.0.113.1" })).status,
  ).toBe(404);
  expect(
    (await get(app, "/anything", { "x-forwarded-for": "203.0.113.1" })).status,
  ).toBe(429);
  expect(
    (
      await get(app, "/anything", {
        "x-forwarded-for": "203.0.113.2, 10.0.0.1",
      })
    ).status,
  ).toBe(404);
  await close();
});

test("without a trusted proxy, X-Forwarded-For is ignored", async () => {
  const { app, close } = await createTestApp({ env: { RATE_LIMIT_MAX: "1" } });
  expect(
    (await get(app, "/anything", { "x-forwarded-for": "203.0.113.1" })).status,
  ).toBe(404);
  expect(
    (await get(app, "/anything", { "x-forwarded-for": "203.0.113.2" })).status,
  ).toBe(429);
  await close();
});

test("the limit resets when the window ends", async () => {
  let time = 1_000_000;
  const app = new Elysia()
    .use(
      rateLimitFeature(
        { RATE_LIMIT_MAX: 1, RATE_LIMIT_WINDOW_MS: 1000, TRUST_PROXY: false },
        { now: () => time },
      ),
    )
    .onError("global", () => new Response("limited", { status: 429 }))
    .get("/", () => "ok");
  const call = async (): Promise<number> =>
    (await app.handle(new Request("http://localhost/"))).status;

  expect(await call()).toBe(200);
  expect(await call()).toBe(429);
  time += 1000;
  expect(await call()).toBe(200);
});
