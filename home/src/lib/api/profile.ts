import type { ProfileView } from "@/types/api";
import { apiRequest } from "./client";

export interface ProfileChangeInput {
  username?: string;
  email?: string;
  /** The new password in plain text. Sent only over the API call; the backend stores a hash (UA-20). */
  password?: string;
}

/** GET /api/v1/users/me. The cookie is sent with the request (FR-51). */
export function getMe(): Promise<ProfileView> {
  return apiRequest<ProfileView>("/api/v1/users/me");
}

/** PATCH /api/v1/users/me. Sends the code to the current email (FR-52). */
export function requestProfileChange(
  input: ProfileChangeInput,
): Promise<{ expiresInSeconds: number }> {
  return apiRequest<{ expiresInSeconds: number }>("/api/v1/users/me", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

/** POST /api/v1/users/me/confirm. Applies the pending change with the code (FR-53). */
export function confirmProfileChange(code: string): Promise<ProfileView> {
  return apiRequest<ProfileView>("/api/v1/users/me/confirm", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

/** POST /api/v1/users/refresh. Gives a new access cookie while the refresh cookie is valid (FR-40). */
export function refreshSession(): Promise<unknown> {
  return apiRequest<unknown>("/api/v1/users/refresh", { method: "POST" });
}
