import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { authRequest, signIn, signUp } from "../../../tests/helpers/auth";
import {
  type TestApp,
  createTestApp,
} from "../../../tests/helpers/create-test-app";

let context: TestApp;

beforeEach(async () => {
  context = await createTestApp();
});
afterEach(async () => {
  await context.close();
});

const me = (cookie?: string): Promise<Response> =>
  context.app.handle(
    new Request("http://localhost:3000/v1/me", {
      headers: cookie === undefined ? {} : { cookie },
    }),
  );

describe("sign-up, sign-in and sign-out", () => {
  test("a new user is signed in and can read their profile", async () => {
    const user = await signUp(context.app, {
      name: "Ada",
      email: "ada@example.test",
    });
    const response = await me(user.cookie);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      id: user.id,
      name: "Ada",
      email: "ada@example.test",
    });
  });

  test("the same email cannot register twice", async () => {
    await signUp(context.app, { email: "taken@example.test" });
    const second = await authRequest(context.app, "/sign-up/email", {
      name: "Other",
      email: "taken@example.test",
      password: "another long password",
    });
    expect(second.status).toBeGreaterThanOrEqual(400);
  });

  test("signing in with the right password gives a working session", async () => {
    const user = await signUp(context.app);
    const session = await signIn(context.app, user.email, user.password);
    expect(session.status).toBe(200);
    expect((await me(session.cookie)).status).toBe(200);
  });

  test("signing in with the wrong password is refused", async () => {
    const user = await signUp(context.app);
    const session = await signIn(context.app, user.email, "not the password");
    expect(session.status).toBe(401);
  });

  test("signing out ends the session", async () => {
    const user = await signUp(context.app);
    const response = await authRequest(
      context.app,
      "/sign-out",
      {},
      user.cookie,
    );
    expect(response.status).toBe(200);
    expect((await me(user.cookie)).status).toBe(401);
  });
});

describe("GET /v1/me", () => {
  test("returns 401 problem details without a session", async () => {
    const response = await me();
    expect(response.status).toBe(401);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
    expect(await response.json()).toMatchObject({
      type: "about:blank#unauthenticated",
      status: 401,
      requestId: response.headers.get("x-request-id"),
    });
  });

  test("returns 401 for a forged cookie", async () => {
    const response = await me("better-auth.session_token=forged.value");
    expect(response.status).toBe(401);
  });
});

describe("account deletion", () => {
  test("requires the password, then removes the user, their sessions and their todos", async () => {
    const user = await signUp(context.app);
    const created = await context.app.handle(
      new Request("http://localhost:3000/v1/todos", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: user.cookie },
        body: JSON.stringify({ title: "Will be removed with the account" }),
      }),
    );
    expect(created.status).toBe(201);

    const withoutPassword = await authRequest(
      context.app,
      "/delete-user",
      { password: "wrong" },
      user.cookie,
    );
    expect(withoutPassword.status).toBeGreaterThanOrEqual(400);
    expect((await me(user.cookie)).status).toBe(200);

    const deleted = await authRequest(
      context.app,
      "/delete-user",
      { password: user.password },
      user.cookie,
    );
    expect(deleted.status).toBe(200);

    expect((await me(user.cookie)).status).toBe(401);
    expect((await signIn(context.app, user.email, user.password)).status).toBe(
      401,
    );
    expect(await context.countRows("todos")).toBe(0);
    expect(await context.countRows("session")).toBe(0);
  });
});
