import { openapi } from "@elysia/openapi";
import { Elysia } from "elysia";
import type { Env } from "@/config/env";

/** Where the documentation UI is served. The JSON document is at `${OPENAPI_PATH}/json`. */
const OPENAPI_PATH = "/openapi";

/**
 * The UI is an HTML page that loads scripts, so a JSON-only content security
 * policy set earlier in the request (by the security-headers feature, when it
 * is present) is removed for this feature's own paths.
 */
const allowDocumentationPage = new Elysia({
  name: "openapi-page-policy",
}).onRequest(({ request, set }) => {
  const path = new URL(request.url).pathname;
  if (path === OPENAPI_PATH || path.startsWith(`${OPENAPI_PATH}/`)) {
    delete set.headers["content-security-policy"];
  }
});

/**
 * The OpenAPI document and its UI, generated from the Zod schemas the routes
 * declare. Off in production unless OPENAPI_ENABLED says otherwise.
 *
 * Attach it after security-headers in app.ts. It is a function, not an Elysia
 * instance, because the document is built from the routes of the app the
 * plugin is attached to directly.
 */
export const openapiFeature =
  (env: Pick<Env, "OPENAPI_ENABLED">) => (app: Elysia) =>
    app.use(allowDocumentationPage).use(
      openapi({
        enabled: env.OPENAPI_ENABLED,
        path: OPENAPI_PATH,
        documentation: { info: { title: "API", version: "1.0.0" } },
        exclude: { paths: ["/api/auth/*"] },
      }),
    );
