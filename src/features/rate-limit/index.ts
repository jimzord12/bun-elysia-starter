import { Elysia } from "elysia";
import type { Env } from "@/config/env";
import { HttpProblemError } from "@/lib/errors";

const EXEMPT_PATHS = new Set(["/health", "/ready"]);

type Window = { count: number; resetAt: number };

/** The first address in X-Forwarded-For, which is the original client when the proxy is trusted. */
const forwardedFor = (request: Request): string | undefined =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;

export type RateLimitOptions = {
  /** The clock, in milliseconds. Tests replace it to move time forward. */
  now?: () => number;
};

/**
 * Limits how many requests one client address may make per fixed window.
 *
 * It runs in the request hook, before routing, auth and validation, so
 * requests that are rejected early still count. Counts are kept in this
 * process's memory: each instance enforces its own limit, and a restart
 * clears them. Health checks are exempt.
 */
export const rateLimitFeature = (
  env: Pick<Env, "RATE_LIMIT_MAX" | "RATE_LIMIT_WINDOW_MS" | "TRUST_PROXY">,
  { now = Date.now }: RateLimitOptions = {},
) => {
  const windows = new Map<string, Window>();
  let nextSweep = 0;

  /** Drops finished windows so the map cannot grow without bound. */
  const sweep = (time: number): void => {
    if (time < nextSweep) return;
    nextSweep = time + env.RATE_LIMIT_WINDOW_MS;
    for (const [key, window] of windows) {
      if (window.resetAt <= time) windows.delete(key);
    }
  };

  return new Elysia({ name: "rate-limit" }).onRequest(
    ({ request, server, set }) => {
      if (EXEMPT_PATHS.has(new URL(request.url).pathname)) return;

      const time = now();
      sweep(time);

      const key =
        (env.TRUST_PROXY ? forwardedFor(request) : undefined) ??
        server?.requestIP(request)?.address ??
        "unknown";
      let window = windows.get(key);
      if (window === undefined || window.resetAt <= time) {
        window = { count: 0, resetAt: time + env.RATE_LIMIT_WINDOW_MS };
        windows.set(key, window);
      }
      window.count += 1;

      const secondsToReset = Math.max(
        1,
        Math.ceil((window.resetAt - time) / 1000),
      );
      set.headers["ratelimit-limit"] = String(env.RATE_LIMIT_MAX);
      set.headers["ratelimit-remaining"] = String(
        Math.max(0, env.RATE_LIMIT_MAX - window.count),
      );
      set.headers["ratelimit-reset"] = String(secondsToReset);

      if (window.count > env.RATE_LIMIT_MAX) {
        set.headers["retry-after"] = String(secondsToReset);
        throw new HttpProblemError({
          status: 429,
          code: "rate-limited",
          title: "Too many requests",
          detail: `Retry after ${secondsToReset} seconds.`,
        });
      }
    },
  );
};
