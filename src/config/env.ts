import { z } from "zod";

const csv = (value: string): string[] =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");

const baseSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().min(0).max(65_535).default(3000),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),
  /** Which database the template runs on. A generated project keeps one and drops this variable. */
  DB_DIALECT: z.enum(["sqlite", "postgres"]).default("sqlite"),
  /** A postgres:// connection string, or for SQLite a file path or `:memory:`. */
  DATABASE_URL: z.string().min(1).default("./local.sqlite"),
  /** The public URL of this API, used by auth for cookies and redirects. */
  APP_URL: z.url().default("http://localhost:3000"),
  /** Signs session cookies. Generate one with `bunx auth secret`. Required in production. */
  BETTER_AUTH_SECRET: z.string().min(32).optional(),
  /** Comma-separated list of origins allowed to call the API from a browser. Empty allows none. */
  CORS_ORIGINS: z.string().default("").transform(csv),
  /** Serve the OpenAPI document and UI at /openapi. Defaults to on, except in production. */
  OPENAPI_ENABLED: z.enum(["true", "false"]).optional(),
  /** Requests one client may make per window. */
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),
  /** Length of the rate-limit window, in milliseconds. */
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  /** Set to true only behind a proxy you control: the client address is then read from X-Forwarded-For. */
  TRUST_PROXY: z.enum(["true", "false"]).default("false"),
  /** Largest accepted request body, in bytes. */
  BODY_LIMIT_BYTES: z.coerce.number().int().positive().default(1_048_576),
  /** How long shutdown waits for in-flight requests, in milliseconds. */
  SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
});

/** Used only when NODE_ENV is not production, so local runs and tests need no setup. */
const DEVELOPMENT_SECRET = "development-only-secret-do-not-use-in-production";

const envSchema = baseSchema
  .refine(
    (env) =>
      env.NODE_ENV !== "production" || env.BETTER_AUTH_SECRET !== undefined,
    {
      path: ["BETTER_AUTH_SECRET"],
      message: "Required when NODE_ENV is production.",
    },
  )
  .transform((env) => ({
    ...env,
    BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET ?? DEVELOPMENT_SECRET,
    OPENAPI_ENABLED:
      env.OPENAPI_ENABLED === undefined
        ? env.NODE_ENV !== "production"
        : env.OPENAPI_ENABLED === "true",
    TRUST_PROXY: env.TRUST_PROXY === "true",
  }));

/** The names of every environment variable the app reads. */
export const envKeys = Object.keys(baseSchema.shape);

export type Env = z.infer<typeof envSchema>;

export class EnvError extends Error {
  override readonly name = "EnvError";
  readonly problems: readonly string[];

  constructor(problems: readonly string[]) {
    super(
      `Invalid environment configuration:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`,
    );
    this.problems = problems;
  }
}

/** Validates a set of environment variables. Throws EnvError listing every problem. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const parsed = envSchema.safeParse(source);
  if (parsed.success) return parsed.data;
  throw new EnvError(
    parsed.error.issues.map(
      (issue) => `${issue.path.join(".")}: ${issue.message}`,
    ),
  );
}

/** Reads the process environment. The only place in the codebase that does. */
export function loadEnv(): Env {
  return parseEnv(Bun.env);
}
