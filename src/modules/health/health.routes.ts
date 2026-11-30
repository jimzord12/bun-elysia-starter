import { Elysia } from "elysia";
import { z } from "zod";
import { PROBLEM_CONTENT_TYPE, problemDto, toProblem } from "@/lib/errors";
import { requestIdOf } from "@/lib/request-context";

const healthResponse = z.object({ status: z.literal("ok") });
const readyResponse = z.object({ status: z.literal("ready") });

export type HealthDeps = {
  /** Throws when the database cannot answer. */
  pingDatabase: () => Promise<void>;
};

export const healthRoutes = ({ pingDatabase }: HealthDeps) =>
  new Elysia({ name: "health" })
    // Liveness: the process is up and able to answer.
    .get("/health", { response: { 200: healthResponse } }, () => ({
      status: "ok" as const,
    }))
    // Readiness: the dependencies this instance needs are reachable.
    .get(
      "/ready",
      { response: { 200: readyResponse, 503: problemDto } },
      async ({ request, set, status }) => {
        try {
          await pingDatabase();
          return { status: "ready" as const };
        } catch {
          set.headers["content-type"] = PROBLEM_CONTENT_TYPE;
          return status(
            503,
            toProblem(
              {
                status: 503,
                code: "not-ready",
                title: "Service unavailable",
                detail: "The database is not reachable.",
              },
              request,
              requestIdOf(request),
            ),
          );
        }
      },
    );
