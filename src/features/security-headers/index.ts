import { Elysia } from "elysia";

export type SecurityHeadersOptions = {
  /** Send Strict-Transport-Security. Turn on only where every request arrives over HTTPS. */
  hsts: boolean;
  /** Path prefixes that serve HTML and so cannot take the JSON-only content security policy. */
  htmlPaths: readonly string[];
};

/**
 * Response headers that harden a JSON API in a browser. Set in the request
 * hook, so they are on every response, including errors and unknown routes.
 */
export const securityHeadersFeature = ({
  hsts,
  htmlPaths,
}: SecurityHeadersOptions) =>
  new Elysia({ name: "security-headers" }).onRequest(({ request, set }) => {
    set.headers["x-content-type-options"] = "nosniff";
    set.headers["x-frame-options"] = "DENY";
    set.headers["referrer-policy"] = "no-referrer";
    set.headers["cross-origin-resource-policy"] = "same-origin";
    if (hsts)
      set.headers["strict-transport-security"] =
        "max-age=31536000; includeSubDomains";

    const path = new URL(request.url).pathname;
    if (
      !htmlPaths.some(
        (prefix) => path === prefix || path.startsWith(`${prefix}/`),
      )
    ) {
      set.headers["content-security-policy"] =
        "default-src 'none'; frame-ancestors 'none'";
    }
  });
