import type { BetterAuthOptions } from "better-auth";

/**
 * The options that decide which tables and columns better-auth needs.
 * Shared by the running app and by the schema generator, so the two cannot drift.
 * After changing them, run `bun run auth:generate` and then `bun run db:generate`.
 */
export const schemaOptions = {
  emailAndPassword: { enabled: true },
  user: { deleteUser: { enabled: true } },
} satisfies BetterAuthOptions;
