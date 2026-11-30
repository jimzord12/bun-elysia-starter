/** Applies pending migrations to the database named by DB_DIALECT and DATABASE_URL. */
import { loadEnv } from "@/config/env";
import { createDatabase } from "@/db";

const env = loadEnv();
const database = createDatabase(env);
await database.migrate();
await database.close();
console.log(`Migrations applied (${env.DB_DIALECT}).`);
