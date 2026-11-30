import { Elysia } from "elysia";
import { UnauthenticatedError } from "@/lib/errors";
import type { Auth } from "./auth";

type CurrentUser = {
  readonly id: string;
  readonly name: string;
  readonly email: string;
};

/**
 * Requires a signed-in user on every route of the plugin that uses it, and
 * gives handlers `userId` and `currentUser`.
 *
 * The session is checked in the transform step, which runs before the body
 * and params are validated. An anonymous caller therefore always gets 401,
 * never a validation error that describes the route's schema.
 *
 * Routes behind the guard declare `401: problemDto` in their response schema.
 */
export const createAuthGuard = (auth: Auth) => {
  const users = new WeakMap<Request, CurrentUser>();

  return new Elysia({ name: "auth-guard" })
    .onTransform("plugin", async ({ request }) => {
      const session = await auth.api.getSession({ headers: request.headers });
      if (session === null) throw new UnauthenticatedError();
      users.set(request, {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      });
    })
    .derive("plugin", ({ request }) => {
      const currentUser = users.get(request);
      if (currentUser === undefined) throw new UnauthenticatedError();
      return { userId: currentUser.id, currentUser };
    });
};

export type AuthGuard = ReturnType<typeof createAuthGuard>;
