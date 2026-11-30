import { describe, expect, test } from "bun:test";

const entry = `${import.meta.dir}/../src/index.ts`;

type Running = {
  port: number;
  process: ReturnType<typeof Bun.spawn>;
  output: () => string;
};

async function startServer(env: Record<string, string>): Promise<Running> {
  const child = Bun.spawn(["bun", entry], {
    env: {
      ...Bun.env,
      NODE_ENV: "test",
      PORT: "0",
      LOG_LEVEL: "info",
      DB_DIALECT: "sqlite",
      DATABASE_URL: ":memory:",
      ...env,
    },
    stdout: "pipe",
    stderr: "pipe",
  });
  let output = "";
  const decoder = new TextDecoder();
  const reader = child.stdout.getReader();
  const deadline = Date.now() + 10_000;
  for (;;) {
    if (Date.now() > deadline)
      throw new Error(`server did not start. Output: ${output}`);
    const { value, done } = await reader.read();
    if (done) throw new Error(`server exited early. Output: ${output}`);
    output += decoder.decode(value);
    const match = /"port":(\d+)/.exec(output);
    if (match?.[1] !== undefined) {
      void (async () => {
        for (;;) {
          const next = await reader.read();
          if (next.done) break;
          output += decoder.decode(next.value);
        }
      })();
      return { port: Number(match[1]), process: child, output: () => output };
    }
  }
}

describe("the running server", () => {
  test("answers /health, rejects an oversized body, and exits 0 on SIGTERM", async () => {
    const server = await startServer({ BODY_LIMIT_BYTES: "1024" });
    const base = `http://localhost:${server.port}`;

    const health = await fetch(`${base}/health`);
    expect(health.status).toBe(200);

    const tooLarge = await fetch(`${base}/health`, {
      method: "POST",
      body: "x".repeat(4096),
    });
    expect(tooLarge.status).toBe(413);

    server.process.kill("SIGTERM");
    expect(await server.process.exited).toBe(0);
    expect(server.output()).toContain("shutdown complete");
  });

  test("refuses to start with invalid configuration and names every problem", async () => {
    const child = Bun.spawn(["bun", entry], {
      env: { ...Bun.env, PORT: "abc", LOG_LEVEL: "loud" },
      stdout: "pipe",
      stderr: "pipe",
    });
    const stderr = await new Response(child.stderr).text();
    expect(await child.exited).toBe(1);
    expect(stderr).toContain("PORT");
    expect(stderr).toContain("LOG_LEVEL");
  });
});
