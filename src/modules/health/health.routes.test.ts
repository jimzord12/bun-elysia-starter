import { expect, test } from "bun:test";
import { treaty } from "@elysia/eden";
import { createTestApp } from "../../../tests/helpers/create-test-app";

test("GET /health reports that the process is up", async () => {
  const api = treaty(createTestApp().app);
  const { data, status, error } = await api.health.get();
  expect(error).toBeNull();
  expect(status).toBe(200);
  expect(data).toEqual({ status: "ok" });
});
