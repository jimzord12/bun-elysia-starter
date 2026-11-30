import { Elysia } from "elysia";

export type SecurityHeadersOptions = {
  /** Send Strict-Transport-Security. Turn on only where every request arrives over HTTPS. */
  hsts: boolean;
};

/**
 * Response headers that harden a JSON API in a browser. Set in the request
 * hook, so they are on every response, including errors and unknown routes.
 *
 * The content security policy allows nothing, which suits JSON. A feature
 * that serves HTML removes it for its own paths, as the openapi feature does.
 */
export const securityHeadersFeature = ({ hsts }: SecurityHeadersOptions) =>
  new Elysia({ name: "security-headers" }).onRequest(({ set }) => {
    set.headers["x-content-type-options"] = "nosniff";
    set.headers["x-frame-options"] = "DENY";
    set.headers["referrer-policy"] = "no-referrer";
    set.headers["cross-origin-resource-policy"] = "same-origin";
    set.headers["content-security-policy"] =
      "default-src 'none'; frame-ancestors 'none'";
    if (hsts)
      set.headers["strict-transport-security"] =
        "max-age=31536000; includeSubDomains";
  });
