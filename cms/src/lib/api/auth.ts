import type { AdminSession } from "@/types/api";
import { apiRequest } from "./client";

/** POST /api/v1/auth/login. The backend sets the session cookies; the browser never reads them. */
export function login(email: string, password: string): Promise<AdminSession> {
  return apiRequest<AdminSession>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

/** POST /api/v1/auth/refresh. Uses the refresh cookie sent with the request. */
export function refresh(): Promise<AdminSession> {
  return apiRequest<AdminSession>("/api/v1/auth/refresh", { method: "POST" });
}
