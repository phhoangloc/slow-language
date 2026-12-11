import type { PublicUser, UserSummary } from "@/types/api";
import { apiRequest } from "./client";

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

/** POST /api/v1/users. Creates an inactive account and sends the activation mail (FR-36). */
export function registerUser(input: RegisterInput): Promise<PublicUser> {
  return apiRequest<PublicUser>("/api/v1/users", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** POST /api/v1/users/activate. Sets the account active (FR-37). */
export function activateUser(token: string): Promise<{ id: number; active: true }> {
  return apiRequest<{ id: number; active: true }>("/api/v1/users/activate", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

/** POST /api/v1/users/login. The backend sets the user cookies; this code never reads them (FR-39). */
export function loginUser(email: string, password: string): Promise<UserSummary> {
  return apiRequest<UserSummary>("/api/v1/users/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

/** Result of a Google login: signed in (the backend set the cookies) or an activation mail was sent. */
export type GoogleLoginOutcome = { kind: "signed-in" } | { kind: "activation-sent" };

/**
 * POST /api/v1/users/google with the Google ID token (FR-42). A new account answers with `active`
 * in the body (201, not signed in); an existing account answers with the user only (200, signed in).
 */
export async function googleLogin(idToken: string): Promise<GoogleLoginOutcome> {
  const data = await apiRequest<UserSummary | PublicUser>("/api/v1/users/google", {
    method: "POST",
    body: JSON.stringify({ idToken }),
  });
  return "active" in data ? { kind: "activation-sent" } : { kind: "signed-in" };
}

/** POST /api/v1/users/logout. The backend expires the user cookies; no session is needed (FR-67). */
export function logoutUser(): Promise<{ loggedOut: true }> {
  return apiRequest<{ loggedOut: true }>("/api/v1/users/logout", { method: "POST" });
}
