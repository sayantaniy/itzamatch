import { apiRequest, ApiError } from "./api-client";
import type { RegistrationInput, User } from "../types/auth";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseUser(payload: unknown): User {
  if (
    !isRecord(payload) ||
    typeof payload.id !== "number" ||
    typeof payload.name !== "string" ||
    typeof payload.email !== "string"
  ) {
    throw new ApiError("The server returned an invalid user profile.");
  }

  return {
    id: payload.id,
    name: payload.name,
    email: payload.email,
  };
}

let currentUserRequest: Promise<User> | null = null;

function currentUser() {
  if (!currentUserRequest) {
    currentUserRequest = apiRequest("/me")
      .then(parseUser)
      .finally(() => {
        currentUserRequest = null;
      });
  }
  return currentUserRequest;
}

export const authService = {
  currentUser,

  async register(input: RegistrationInput) {
    return parseUser(
      await apiRequest("/register", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    );
  },

  async login(email: string, password: string) {
    await apiRequest("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  async loginWithGoogle(idToken: string) {
    await apiRequest("/google", {
      method: "POST",
      body: JSON.stringify({ id_token: idToken }),
    });
  },

  async logout() {
    await apiRequest("/logout", { method: "POST" });
  },
};
