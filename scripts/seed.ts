/**
 * Adds a demo user and a few todos to the local database.
 * Run `bun run db:migrate` first. Sign in with the email and password printed at the end.
 */
import { createApp } from "@/app";
import { loadEnv } from "@/config/env";
import { createDatabase } from "@/db";
import { createLogger } from "@/lib/logger";

const DEMO = {
  name: "Demo User",
  email: "demo@example.test",
  password: "demo-password-123",
};

const env = loadEnv();
if (env.NODE_ENV === "production") {
  console.error("Refusing to seed a production database.");
  process.exit(1);
}

const database = createDatabase(env);
const app = createApp({
  env,
  logger: createLogger({ level: "silent" }),
  database,
});

const post = (
  path: string,
  body: unknown,
  cookie?: string,
): Promise<Response> =>
  app.handle(
    new Request(`${env.APP_URL}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: env.APP_URL,
        ...(cookie === undefined ? {} : { cookie }),
      },
      body: JSON.stringify(body),
    }),
  );

let session = await post("/api/auth/sign-up/email", DEMO);
if (session.status !== 200)
  session = await post("/api/auth/sign-in/email", DEMO);
if (session.status !== 200) {
  console.error(
    `Could not create or sign in the demo user (status ${session.status}).`,
  );
  process.exit(1);
}
const cookie = session.headers
  .getSetCookie()
  .map((value) => value.split(";")[0] ?? "")
  .join("; ");

const titles = [
  "Read docs/architecture.md",
  "Replace the todos module with your own",
  "Delete this seed data",
];
for (const title of titles) await post("/v1/todos", { title }, cookie);

await database.close();
console.log(
  `Seeded ${titles.length} todos for ${DEMO.email} (password: ${DEMO.password}) on ${env.DB_DIALECT}.`,
);
