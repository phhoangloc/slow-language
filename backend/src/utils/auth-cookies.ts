import type { CookieOptions, Response } from "express";
import { env } from "../config/env.js";

/** Cookie names for the admin session (ADMIN-01). User cookies are defined with the user feature. */
export const ADMIN_ACCESS_COOKIE = "access_token";
export const ADMIN_REFRESH_COOKIE = "refresh_token";

/** httpOnly, sameSite lax, path /, secure in production, maxAge equal to the token TTL (AD-07). */
function cookieOptions(maxAgeSeconds: number): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: env.NODE_ENV === "production",
    maxAge: maxAgeSeconds * 1000,
  };
}

export function setAccessCookie(
  res: Response,
  name: string,
  token: string,
  ttlSeconds: number,
): void {
  res.cookie(name, token, cookieOptions(ttlSeconds));
}

export function setRefreshCookie(
  res: Response,
  name: string,
  token: string,
  ttlSeconds: number,
): void {
  res.cookie(name, token, cookieOptions(ttlSeconds));
}

/** Expires a cookie. The path and flags must match the ones used when it was set (FR-67). */
export function clearCookie(res: Response, name: string): void {
  res.clearCookie(name, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: env.NODE_ENV === "production",
  });
}
