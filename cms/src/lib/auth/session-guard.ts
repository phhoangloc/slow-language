/**
 * Rules for the CMS route guard (admin-requirement.md FR-56). This module has no imports so the
 * proxy (Edge runtime) and the client guard can both use it.
 */

/** The admin access cookie set by the backend (backend `auth-cookies.ts`). */
export const ADMIN_ACCESS_COOKIE = "access_token";

/**
 * The admin refresh cookie (backend `auth-cookies.ts`). It lasts longer than the access cookie, so a
 * page can still refresh the session after the access cookie has expired.
 */
export const ADMIN_REFRESH_COOKIE = "refresh_token";

export const LOGIN_PATH = "/login";

/**
 * True when a request must be sent to `/login`: every page except the sign-in page needs a session
 * cookie. Either cookie is enough: the access cookie expires first, and the client guard then
 * refreshes the session with the refresh cookie (FR-56). A rejected refresh still goes to `/login`.
 */
export function needsLoginRedirect(
  pathname: string,
  hasAccessCookie: boolean,
  hasRefreshCookie = false,
): boolean {
  return pathname !== LOGIN_PATH && !hasAccessCookie && !hasRefreshCookie;
}

/**
 * True when the backend refused the session (no valid token and no valid refresh token).
 * Other failures, such as a network error, do not sign the user out.
 */
export function isSessionRejected(err: unknown): boolean {
  if (typeof err !== "object" || err === null || !("status" in err)) return false;
  return err.status === 401 || err.status === 403;
}
