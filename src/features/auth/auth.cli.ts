/**
 * Read only by the better-auth CLI (`bun run auth:generate`) to work out the
 * tables it needs. The running app builds its instance in ./auth.ts.
 */
import { betterAuth } from "better-auth";
import { schemaOptions } from "./options";

export const auth = betterAuth(schemaOptions);
