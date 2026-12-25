import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../src/services/api-client";
import { authService } from "../src/services/auth-service";

const user = {
  id: 12,
  name: "Casey Candidate",
  email: "casey@example.com",
};

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function withMockFetch(
  handler: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
  run: () => Promise<void>,
) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = handler;
  try {
    await run();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test("registration sends the backend's name, email, and password fields", async () => {
  await withMockFetch(async (input, init) => {
    assert.equal(input, "/api/auth/register");
    assert.equal(init?.method, "POST");
    assert.equal(init?.credentials, "include");
    assert.deepEqual(JSON.parse(String(init?.body)), {
      name: user.name,
      email: user.email,
      password: "correct-horse-battery",
    });
    return jsonResponse(user, 201);
  }, async () => {
    assert.deepEqual(
      await authService.register({
        name: user.name,
        email: user.email,
        password: "correct-horse-battery",
      }),
      user,
    );
  });
});

test("duplicate registration preserves the backend conflict message", async () => {
  await withMockFetch(
    async () => jsonResponse({ detail: "Email already registered" }, 409),
    async () => {
      await assert.rejects(
        authService.register({
          name: user.name,
          email: user.email,
          password: "correct-horse-battery",
        }),
        (error: unknown) =>
          error instanceof ApiError &&
          error.status === 409 &&
          error.message === "Email already registered",
      );
    },
  );
});

test("invalid credentials surface the backend's unauthorized response", async () => {
  await withMockFetch(
    async () => jsonResponse({ detail: "Invalid email or password" }, 401),
    async () => {
      await assert.rejects(
        authService.login(user.email, "incorrect-password"),
        (error: unknown) =>
          error instanceof ApiError &&
          error.status === 401 &&
          error.message === "Invalid email or password",
      );
    },
  );
});

test("successful login retrieves the cookie-authenticated profile", async () => {
  const requests: Array<{ path: string | URL | Request; init?: RequestInit }> = [];
  await withMockFetch(
    async (input, init) => {
      requests.push({ path: input, init });
      return input === "/api/auth/login"
        ? jsonResponse({ message: "Login successful" })
        : jsonResponse(user);
    },
    async () => {
      await authService.login(user.email, "correct-horse-battery");
      assert.deepEqual(await authService.currentUser(), user);
    },
  );

  assert.deepEqual(
    requests.map(({ path }) => path),
    ["/api/auth/login", "/api/auth/me"],
  );
  assert.ok(requests.every(({ init }) => init?.credentials === "include"));
});

test("Google sign-in exchanges only the ID token and logout is credentialed", async () => {
  const requests: Array<{ path: string | URL | Request; init?: RequestInit }> = [];
  await withMockFetch(async (input, init) => {
    requests.push({ path: input, init });
    return jsonResponse({ message: "ok" });
  }, async () => {
    await authService.loginWithGoogle("google-id-token");
    await authService.logout();
  });

  assert.deepEqual(
    requests.map(({ path }) => path),
    ["/api/auth/google", "/api/auth/logout"],
  );
  assert.deepEqual(JSON.parse(String(requests[0].init?.body)), {
    id_token: "google-id-token",
  });
  assert.ok(requests.every(({ init }) => init?.credentials === "include"));
});
