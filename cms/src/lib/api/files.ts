import type { AdminFile } from "@/types/api";
import { apiRequest } from "./client";

export interface UpdateFileInput {
  name?: string;
  detail?: string | null;
}

/** GET /api/v1/admin/files: every file, newest first (FR-58). */
export function listFiles(): Promise<AdminFile[]> {
  return apiRequest<AdminFile[]>("/api/v1/admin/files");
}

/** GET /api/v1/admin/files/:id (FR-59). */
export function getFile(id: number): Promise<AdminFile> {
  return apiRequest<AdminFile>(`/api/v1/admin/files/${String(id)}`);
}

/** POST /api/v1/admin/files with multipart fields `file`, `name?`, `detail?` (FR-57). */
export function uploadFile(form: FormData): Promise<AdminFile> {
  return apiRequest<AdminFile>("/api/v1/admin/files", { method: "POST", body: form });
}

/** PUT /api/v1/admin/files/:id/content: replaces the stored bytes with the multipart `file` (FR-71). */
export function replaceFileContent(id: number, form: FormData): Promise<AdminFile> {
  return apiRequest<AdminFile>(`/api/v1/admin/files/${String(id)}/content`, {
    method: "PUT",
    body: form,
  });
}

/** PATCH /api/v1/admin/files/:id: rename and/or detail (FR-60). */
export function updateFile(id: number, changes: UpdateFileInput): Promise<AdminFile> {
  return apiRequest<AdminFile>(`/api/v1/admin/files/${String(id)}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

/** DELETE /api/v1/admin/files/:id (FR-61). */
export function deleteFile(id: number): Promise<{ id: number }> {
  return apiRequest<{ id: number }>(`/api/v1/admin/files/${String(id)}`, { method: "DELETE" });
}
