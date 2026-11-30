import type { Logger } from "@/lib/logger";

export type ShutdownOptions = {
  /** Stops accepting requests and resolves when in-flight requests have finished. */
  stopServer: () => Promise<void>;
  /** Closes other resources, such as database connections, after the server has stopped. */
  closeResources: () => Promise<void>;
  timeoutMs: number;
  logger: Logger;
};

/**
 * Returns a function that shuts the process down once, however often it is
 * called. It resolves to the exit code: 0 for a clean stop, 1 on timeout or error.
 */
export function createShutdown(
  options: ShutdownOptions,
): (signal: string) => Promise<number> {
  let running: Promise<number> | undefined;

  const run = async (signal: string): Promise<number> => {
    options.logger.info({ signal }, "shutting down");
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<"timeout">((resolve) => {
      timer = setTimeout(() => {
        resolve("timeout");
      }, options.timeoutMs);
    });
    const work = (async (): Promise<"done"> => {
      await options.stopServer();
      await options.closeResources();
      return "done";
    })();

    try {
      const outcome = await Promise.race([work, timeout]);
      if (outcome === "timeout") {
        options.logger.error(
          { timeoutMs: options.timeoutMs },
          "shutdown timed out",
        );
        return 1;
      }
      options.logger.info("shutdown complete");
      return 0;
    } catch (error) {
      options.logger.error({ err: error }, "shutdown failed");
      return 1;
    } finally {
      clearTimeout(timer);
    }
  };

  return (signal) => {
    running ??= run(signal);
    return running;
  };
}
