import { type AuthDeps, createAuth } from "./auth";
import { createAuthGuard } from "./guard";
import { authRoutes } from "./routes";

/**
 * The type a module asks for when its routes need a signed-in user.
 * @public
 */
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
