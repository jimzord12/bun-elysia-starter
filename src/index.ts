import { createApp } from "@/app";
import { EnvError, loadEnv } from "@/config/env";
import { createLogger } from "@/lib/logger";
import { createShutdown } from "@/lib/shutdown";

function start(): void {
  let env;
  try {
    env = loadEnv();
  } catch (error) {
    if (error instanceof EnvError) {
      console.error(error.message);
      process.exit(1);
    }
    throw error;
  }

  const logger = createLogger({ level: env.LOG_LEVEL });
  const app = createApp({ env, logger });
  app.listen(env.PORT);
  logger.info(
    { port: app.server?.port, env: env.NODE_ENV },
    "server listening",
  );

  const shutdown = createShutdown({
    stopServer: async () => {
      await app.stop();
    },
    closeResources: async () => {},
    timeoutMs: env.SHUTDOWN_TIMEOUT_MS,
    logger,
  });

  for (const signal of ["SIGTERM", "SIGINT"] as const) {
    process.on(signal, () => {
      void shutdown(signal).then((code) => process.exit(code));
    });
  }
}

start();
