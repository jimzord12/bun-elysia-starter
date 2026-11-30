import { Elysia } from "elysia";
import { z } from "zod";

const healthResponse = z.object({ status: z.literal("ok") });

/** Liveness: the process is up and able to answer. */
export const healthRoutes = () =>
  new Elysia({ name: "health" }).get(
    "/health",
    { response: { 200: healthResponse } },
    () => ({
      status: "ok" as const,
    }),
  );
