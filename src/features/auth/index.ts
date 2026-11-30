import { type AuthDeps, createAuth } from "./auth";
import { createAuthGuard } from "./guard";
import { authRoutes } from "./routes";

export type { AuthGuard } from "./guard";

/**
 * The auth feature. `routes` is attached once in app.ts; `guard` is passed to
 * the modules whose routes need a signed-in user.
 */
export function authFeature(deps: AuthDeps) {
  const auth = createAuth(deps);
  const guard = createAuthGuard(auth);
  return { routes: authRoutes(auth, guard), guard };
}
