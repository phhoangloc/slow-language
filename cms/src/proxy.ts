import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_ACCESS_COOKIE,
  ADMIN_REFRESH_COOKIE,
  LOGIN_PATH,
  needsLoginRedirect,
} from "@/lib/auth/session-guard";

/**
 * First line of the CMS guard (FR-56): a request without an admin session cookie is sent to `/login`
 * before any page renders. The cookies' content is checked by the backend on the first API call.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasAccess = request.cookies.has(ADMIN_ACCESS_COOKIE);
  const hasRefresh = request.cookies.has(ADMIN_REFRESH_COOKIE);
  if (needsLoginRedirect(pathname, hasAccess, hasRefresh)) {
    const url = request.nextUrl.clone();
    url.pathname = LOGIN_PATH;
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // Skip Next.js static assets and the favicon.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
