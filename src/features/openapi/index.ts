import { openapi } from "@elysia/openapi";
import type { Env } from "@/config/env";

/** Where the documentation UI is served. The JSON document is at `${OPENAPI_PATH}/json`. */
export const OPENAPI_PATH = "/openapi";

/**
 * The OpenAPI document and its UI, generated from the Zod schemas the routes
 * declare. Off in production unless OPENAPI_ENABLED says otherwise.
 */
export const openapiFeature = (env: Pick<Env, "OPENAPI_ENABLED">) =>
  openapi({
    enabled: env.OPENAPI_ENABLED,
    path: OPENAPI_PATH,
    documentation: {
      info: { title: "API", version: "1.0.0" },
    },
    exclude: { paths: ["/api/auth/*"] },
  });
