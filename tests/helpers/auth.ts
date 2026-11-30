import type { App } from "@/app";

export type TestUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  /** Send as the `cookie` header to act as this user. */
  cookie: string;
};

let counter = 0;

const cookieFrom = (response: Response): string =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0] ?? "")
    .filter((pair) => pair !== "" && !pair.endsWith("="))
    .join("; ");

/** Posts JSON to one of better-auth's endpoints, optionally as a signed-in user. */
export function authRequest(
  app: App,
  path: string,
  body: unknown,
  cookie?: string,
): Promise<Response> {
  return app.handle(
    new Request(`http://localhost:3000/api/auth${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "http://localhost:3000",
        ...(cookie === undefined ? {} : { cookie }),
      },
      body: JSON.stringify(body),
    }),
  );
}

/** Registers a new user through the real sign-up endpoint and returns their session cookie. */
export async function signUp(
  app: App,
  overrides: Partial<Pick<TestUser, "name" | "email" | "password">> = {},
): Promise<TestUser> {
  counter += 1;
  const name = overrides.name ?? `User ${counter}`;
  const email =
    overrides.email ?? `user-${counter}-${Bun.randomUUIDv7()}@example.test`;
  const password = overrides.password ?? "correct horse battery staple";

  const response = await authRequest(app, "/sign-up/email", {
    name,
    email,
    password,
  });
  if (response.status !== 200) {
    throw new Error(
      `sign-up failed with ${response.status}: ${await response.text()}`,
    );
  }
  const body: unknown = await response.json();
  const user: unknown =
    typeof body === "object" && body !== null
      ? Reflect.get(body, "user")
      : undefined;
  const id: unknown =
    typeof user === "object" && user !== null
      ? Reflect.get(user, "id")
      : undefined;
  if (typeof id !== "string")
    throw new Error("sign-up response had no user id");

  return { id, name, email, password, cookie: cookieFrom(response) };
}

/** Signs an existing user in and returns the new session cookie. */
export async function signIn(
  app: App,
  email: string,
  password: string,
): Promise<{ status: number; cookie: string }> {
  const response = await authRequest(app, "/sign-in/email", {
    email,
    password,
  });
  return { status: response.status, cookie: cookieFrom(response) };
}
