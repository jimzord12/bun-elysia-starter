import { describe, expect, test } from "bun:test";
import { createLogger } from "./logger";
import { createShutdown } from "./shutdown";

const logger = createLogger({ level: "silent" });

describe("createShutdown", () => {
  test("stops the server, then closes resources, and reports a clean exit", async () => {
    const order: string[] = [];
    const shutdown = createShutdown({
      stopServer: async () => {
        order.push("server");
      },
      closeResources: async () => {
        order.push("resources");
      },
      timeoutMs: 1000,
      logger,
    });
    expect(await shutdown("SIGTERM")).toBe(0);
    expect(order).toEqual(["server", "resources"]);
  });

  test("runs once even when signalled twice", async () => {
    let stops = 0;
    const shutdown = createShutdown({
      stopServer: async () => {
        stops += 1;
      },
      closeResources: async () => {},
      timeoutMs: 1000,
      logger,
    });
    await Promise.all([shutdown("SIGTERM"), shutdown("SIGINT")]);
    expect(stops).toBe(1);
  });

  test("reports failure when shutdown takes longer than the timeout", async () => {
    const shutdown = createShutdown({
      stopServer: () => new Promise<void>(() => {}),
      closeResources: async () => {},
      timeoutMs: 20,
      logger,
    });
    expect(await shutdown("SIGTERM")).toBe(1);
  });

  test("reports failure when closing a resource throws", async () => {
    const shutdown = createShutdown({
      stopServer: async () => {},
      closeResources: async () => {
        throw new Error("database refused to close");
      },
      timeoutMs: 1000,
      logger,
    });
    expect(await shutdown("SIGTERM")).toBe(1);
  });
});
