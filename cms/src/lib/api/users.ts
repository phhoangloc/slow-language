import type { AdminUser } from "@/types/api";
import { apiRequest } from "./client";

export interface CreateUserInput {
  username: string;
  email: string;
  password: string;
  active?: boolean;
}

export interface UpdateUserInput {
  username?: string;
  email?: string;
  active?: boolean;
  isBanned?: boolean;
}

/** GET /api/v1/admin/users. Every account (FR-46). */
export function listUsers(): Promise<AdminUser[]> {
  return apiRequest<AdminUser[]>("/api/v1/admin/users");
}

/** POST /api/v1/admin/users. Active by default (FR-47). */
export function createUser(input: CreateUserInput): Promise<Omit<AdminUser, "isBanned">> {
  return apiRequest<Omit<AdminUser, "isBanned">>("/api/v1/admin/users", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** PATCH /api/v1/admin/users/:id. Changes username, email, active or isBanned (FR-48, FR-49). */
export function updateUser(id: number, changes: UpdateUserInput): Promise<AdminUser> {
  return apiRequest<AdminUser>(`/api/v1/admin/users/${String(id)}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}
