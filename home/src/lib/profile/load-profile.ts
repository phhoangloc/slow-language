import { ApiError } from "@/lib/api/client";
import { getMe, refreshSession } from "@/lib/api/profile";
import type { ProfileView } from "@/types/api";

function isNoSession(err: unknown): boolean {
  return err instanceof ApiError && (err.status === 401 || err.status === 403);
}

/**
 * Returns the signed-in profile, or null when there is no session. An expired access token is
 * renewed once with the refresh cookie (FR-40) before giving up.
 */
export async function loadProfile(): Promise<ProfileView | null> {
  try {
    return await getMe();
  } catch (err) {
    if (!isNoSession(err)) throw err;
  }
  try {
    await refreshSession();
    return await getMe();
  } catch (err) {
    if (isNoSession(err)) return null;
    throw err;
  }
}
