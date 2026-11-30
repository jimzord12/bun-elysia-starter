import { Elysia } from "elysia";
import { z } from "zod";
import { problemDto } from "@/lib/errors";
import { AUTH_BASE_PATH, type Auth } from "./auth";
import type { AuthGuard } from "./guard";

const meDto = z.object({ id: z.string(), name: z.string(), email: z.email() });

/**
 * better-auth's own endpoints (sign-up, sign-in, sign-out, update-user,
 * change-password, delete-user) under /api/auth, plus GET /v1/me.
 */
export const authRoutes = (auth: Auth, guard: AuthGuard) =>
  new Elysia({ name: "auth" })
    .all(`${AUTH_BASE_PATH}/*`, { parse: "none" }, ({ request }) =>
      auth.handler(request),
    )
    .use(guard)
    .get(
      "/v1/me",
      { response: { 200: meDto, 401: problemDto } },
      ({ currentUser }) => currentUser,
    );
