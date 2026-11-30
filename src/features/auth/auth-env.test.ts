import { describe, expect, test } from "bun:test";
import { parseEnv } from "@/config/env";

describe("BETTER_AUTH_SECRET", () => {
  test("has a development fallback outside production", () => {
    expect(parseEnv({}).BETTER_AUTH_SECRET.length).toBeGreaterThanOrEqual(32);
  });

  test("is required in production", () => {
    expect(() => parseEnv({ NODE_ENV: "production" })).toThrow(
      /BETTER_AUTH_SECRET/,
    );
  });
});
