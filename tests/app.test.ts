import { describe, expect, test } from "bun:test";
import { z } from "zod";
import { createTestApp } from "./helpers/create-test-app";

const get = (path: string, headers: Record<string, string> = {}): Request =>
  new Request(`http://localhost${path}`, { headers });

const postJson = (path: string, body: string): Request =>
  new Request(`http://localhost${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });

describe("request ID", () => {
  test("is generated, returned in the response and written to the request log", async () => {
    const { app, logs } = await createTestApp();
    const response = await app.handle(get("/health"));
    const requestId = response.headers.get("x-request-id");
    expect(requestId).toMatch(/^[\w-]{8,}$/);

    await Bun.sleep(5);
    const line = logs.find((entry) => entry["msg"] === "request completed");
    expect(line).toMatchObject({
      requestId,
      method: "GET",
      path: "/health",
      status: 200,
    });
  });

  test("is reused when the caller sends a well-formed one", async () => {
    const { app } = await createTestApp();
    const response = await app.handle(
      get("/health", { "x-request-id": "trace-12345678" }),
    );
    expect(response.headers.get("x-request-id")).toBe("trace-12345678");
  });

  test("is replaced when the caller sends a malformed one", async () => {
    const { app } = await createTestApp();
    const response = await app.handle(
      get("/health", { "x-request-id": "bad id with spaces" }),
    );
    expect(response.headers.get("x-request-id")).not.toBe("bad id with spaces");
  });
});

describe("error responses", () => {
  test("an unknown route returns problem details with the request ID", async () => {
    const { app } = await createTestApp();
    const response = await app.handle(get("/nope"));
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
    const body: unknown = await response.json();
    expect(body).toEqual({
      type: "about:blank#not-found",
      title: "Not found",
      status: 404,
      instance: "/nope",
      requestId: response.headers.get("x-request-id"),
    });
  });

  test("a body that fails validation returns 422 with the failing fields", async () => {
    const { app } = await createTestApp();
    app.post(
      "/echo",
      { body: z.object({ title: z.string().min(1) }) },
      ({ body }) => body,
    );
    const response = await app.handle(
      postJson("/echo", JSON.stringify({ title: "" })),
    );
    expect(response.status).toBe(422);
    const body: unknown = await response.json();
    expect(body).toMatchObject({
      type: "about:blank#validation",
      status: 422,
      instance: "/echo",
      errors: [{ path: "title" }],
    });
  });

  test("a malformed JSON body returns 400", async () => {
    const { app } = await createTestApp();
    app.post(
      "/echo",
      { body: z.object({ title: z.string() }) },
      ({ body }) => body,
    );
    const response = await app.handle(postJson("/echo", "{not json"));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      type: "about:blank#malformed-body",
      status: 400,
    });
  });

  test("an unexpected error returns 500 without leaking the message, and is logged", async () => {
    const { app, logs } = await createTestApp();
    app.get("/boom", () => {
      throw new Error("connection string postgres://user:hunter2@db");
    });
    const response = await app.handle(get("/boom"));
    expect(response.status).toBe(500);
    const text = await response.text();
    expect(text).not.toContain("hunter2");
    expect(JSON.parse(text)).toMatchObject({
      type: "about:blank#internal",
      title: "Internal server error",
    });

    const requestId = response.headers.get("x-request-id");
    expect(
      logs.find((entry) => entry["msg"] === "unhandled error"),
    ).toMatchObject({ requestId, level: 50 });
  });
});

describe("CORS", () => {
  test("allows a listed origin and ignores an unlisted one", async () => {
    const { app } = await createTestApp({
      env: { CORS_ORIGINS: "https://app.example" },
    });
    const allowed = await app.handle(
      get("/health", { origin: "https://app.example" }),
    );
    expect(allowed.headers.get("access-control-allow-origin")).toBe(
      "https://app.example",
    );
    const denied = await app.handle(
      get("/health", { origin: "https://evil.example" }),
    );
    expect(denied.headers.get("access-control-allow-origin")).toBeNull();
  });
});
