import { cors } from "@elysia/cors";
import {
  Elysia,
  ElysiaError,
  NotFound,
  ParseError,
  ValidationError,
} from "elysia";
import type { Env } from "@/config/env";
import { type FieldIssue, problemResponse } from "@/lib/errors";
import type { Logger } from "@/lib/logger";
import { contextOf, requestContext } from "@/lib/request-context";
import { healthRoutes } from "@/modules/health";

export type AppDeps = {
  env: Env;
  logger: Logger;
};

function validationIssues(error: ValidationError): FieldIssue[] {
  const all: unknown = error.all;
  if (!Array.isArray(all)) return [];
  return all.map((issue: unknown) => {
    const path: unknown =
      typeof issue === "object" && issue !== null
        ? Reflect.get(issue, "path")
        : undefined;
    const message: unknown =
      typeof issue === "object" && issue !== null
        ? Reflect.get(issue, "message")
        : undefined;
    return {
      path: typeof path === "string" ? path : "",
      message: typeof message === "string" ? message : "Invalid value",
    };
  });
}

/**
 * Builds the application. This is the only place where features and modules
 * are attached, and it binds no port, so tests can call it directly.
 */
export function createApp({ env, logger }: AppDeps) {
  return new Elysia({ serve: { maxRequestBodySize: env.BODY_LIMIT_BYTES } })
    .use(requestContext(logger))
    .use(
      cors({ origin: env.CORS_ORIGINS.length > 0 ? env.CORS_ORIGINS : false }),
    )
    .onError("global", ({ error, request }) => {
      const { requestId, log } = contextOf(request, logger);

      // A response that fails its own schema is our bug, so it falls through to 500.
      if (error instanceof ValidationError && error.status === 422) {
        return problemResponse(
          {
            status: 422,
            code: "validation",
            title: "Validation failed",
            detail: "The request did not match the expected shape.",
            errors: validationIssues(error),
          },
          request,
          requestId,
        );
      }
      if (error instanceof NotFound) {
        return problemResponse(
          { status: 404, code: "not-found", title: "Not found" },
          request,
          requestId,
        );
      }
      if (error instanceof ParseError) {
        return problemResponse(
          {
            status: 400,
            code: "malformed-body",
            title: "Malformed request body",
          },
          request,
          requestId,
        );
      }
      if (
        error instanceof ElysiaError &&
        !(error instanceof ValidationError) &&
        error.status !== undefined &&
        error.status >= 400 &&
        error.status < 500
      ) {
        return problemResponse(
          {
            status: error.status,
            code: error.code ?? "client-error",
            title: error.response ?? "Request failed",
          },
          request,
          requestId,
        );
      }

      log.error({ err: error }, "unhandled error");
      return problemResponse(
        {
          status: 500,
          code: "internal",
          title: "Internal server error",
          ...(env.NODE_ENV === "development" && error instanceof Error
            ? { detail: error.message }
            : {}),
        },
        request,
        requestId,
      );
    })
    .use(healthRoutes());
}

export type App = ReturnType<typeof createApp>;
