import { describe, expect, test } from "bun:test";
import { EnvError, envKeys, parseEnv } from "./env";

describe("parseEnv", () => {
  test("applies defaults when nothing is set", () => {
    const env = parseEnv({});
    expect(env.NODE_ENV).toBe("development");
    expect(env.PORT).toBe(3000);
    expect(env.CORS_ORIGINS).toEqual([]);
  });

  test("coerces numbers and splits lists", () => {
    const env = parseEnv({
      PORT: "8080",
      CORS_ORIGINS: "https://a.example, https://b.example,",
    });
    expect(env.PORT).toBe(8080);
    expect(env.CORS_ORIGINS).toEqual([
      "https://a.example",
      "https://b.example",
    ]);
  });

  test("reports every problem at once", () => {
    let thrown: unknown;
    try {
      parseEnv({
        PORT: "not-a-number",
        NODE_ENV: "staging",
        LOG_LEVEL: "loud",
      });
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeInstanceOf(EnvError);
    if (!(thrown instanceof EnvError)) throw new Error("expected EnvError");
    expect(thrown.problems).toHaveLength(3);
    expect(thrown.message).toContain("PORT");
    expect(thrown.message).toContain("NODE_ENV");
    expect(thrown.message).toContain("LOG_LEVEL");
  });
});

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

describe(".env.example", () => {
  test("lists exactly the variables in the schema", async () => {
    const text = await Bun.file(`${import.meta.dir}/../../.env.example`).text();
    const documented = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line !== "" && !line.startsWith("#"))
      .map((line) => line.slice(0, line.indexOf("=")))
      .toSorted();
    expect(documented).toEqual(envKeys.toSorted());
  });

  test("is itself a valid configuration", async () => {
    const text = await Bun.file(`${import.meta.dir}/../../.env.example`).text();
    const values = Object.fromEntries(
      text
        .split("\n")
        .filter((line) => line.includes("=") && !line.trim().startsWith("#"))
        .map((line) => [
          line.slice(0, line.indexOf("=")).trim(),
          line.slice(line.indexOf("=") + 1).trim(),
        ]),
    );
    expect(() => parseEnv(values)).not.toThrow();
  });
});
