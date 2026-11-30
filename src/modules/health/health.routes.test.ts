import { expect, test } from "bun:test";
import { treaty } from "@elysia/eden";
import { createTestApp } from "../../../tests/helpers/create-test-app";

test("GET /health reports that the process is up", async () => {
  const { app, close } = await createTestApp();
  const { data, status, error } = await treaty(app).health.get();
  expect(error).toBeNull();
  expect(status).toBe(200);
  expect(data).toEqual({ status: "ok" });
  await close();
});

test("GET /ready reports that the database answers", async () => {
  const { app, close } = await createTestApp();
  const { data, status } = await treaty(app).ready.get();
  expect(status).toBe(200);
  expect(data).toEqual({ status: "ready" });
  await close();
});

test("GET /ready returns 503 when the database does not answer", async () => {
  const { database, close } = await createTestApp();
  const broken = {
    ...database,
    ping: async (): Promise<void> => {
      throw new Error("connection refused");
    },
  };
  const { app } = await createTestApp({ database: broken });
  const response = await app.handle(new Request("http://localhost/ready"));
  expect(response.status).toBe(503);
  expect(await response.json()).toMatchObject({
    type: "about:blank#not-ready",
    status: 503,
  });
  await close();
});
