import { Elysia } from "elysia";
import type { Logger } from "@/lib/logger";

export type RequestContext = {
  readonly requestId: string;
  readonly log: Logger;
  readonly startedAt: number;
};

const REQUEST_ID_HEADER = "x-request-id";
const VALID_REQUEST_ID = /^[\w.:-]{8,128}$/;

const contexts = new WeakMap<Request, RequestContext>();

/** The context for a request, including in the error handler where derived values may be missing. */
export function contextOf(request: Request, logger: Logger): RequestContext {
  const existing = contexts.get(request);
  if (existing !== undefined) return existing;

  const incoming = request.headers.get(REQUEST_ID_HEADER);
  const requestId =
    incoming !== null && VALID_REQUEST_ID.test(incoming)
      ? incoming
      : Bun.randomUUIDv7();
  const context: RequestContext = {
    requestId,
    log: logger.child({ requestId }),
    startedAt: performance.now(),
  };
  contexts.set(request, context);
  return context;
}

/** The ID of a request that has already passed through the request context. */
export function requestIdOf(request: Request): string {
  return contexts.get(request)?.requestId ?? "unknown";
}

/**
 * Gives every request an ID and a logger that carries it, returns the ID in
 * the response, and writes one log line when the request finishes.
 */
export const requestContext = (logger: Logger) =>
  new Elysia({ name: "request-context" })
    .derive("global", ({ request, set }) => {
      const context = contextOf(request, logger);
      set.headers[REQUEST_ID_HEADER] = context.requestId;
      return { requestId: context.requestId, log: context.log };
    })
    .onAfterResponse("global", ({ request, set }) => {
      const context = contextOf(request, logger);
      context.log.info(
        {
          method: request.method,
          path: new URL(request.url).pathname,
          status: typeof set.status === "number" ? set.status : 200,
          durationMs: Math.round(performance.now() - context.startedAt),
        },
        "request completed",
      );
    });
