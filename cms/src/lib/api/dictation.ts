import type { Dictation } from "@/types/api";
import { apiRequest, apiUploadWithProgress } from "./client";

/**
 * POST /api/v1/admin/dictations with the multipart fields `file` (mp3) and `name?` (FR-74).
 * `onProgress` receives the upload percentage (FR-77).
 */
export function createDictation(
  form: FormData,
  onProgress: (percent: number) => void,
): Promise<Dictation> {
  return apiUploadWithProgress<Dictation>("/api/v1/admin/dictations", form, onProgress);
}

/** POST /api/v1/admin/dictations/from-youtube: a dictation from one YouTube link (FR-89, FR-90). */
export function createDictationFromYoutube(url: string): Promise<Dictation> {
  return apiRequest<Dictation>("/api/v1/admin/dictations/from-youtube", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}

/** GET /api/v1/admin/dictations/:id: one dictation (FR-80). */
export function getDictation(id: number): Promise<Dictation> {
  return apiRequest<Dictation>(`/api/v1/admin/dictations/${String(id)}`);
}

/** PATCH /api/v1/admin/dictations/:id: the name and the subtitle (FR-84). */
export function updateDictation(
  id: number,
  body: { name: string; subtitle: string },
): Promise<Dictation> {
  return apiRequest<Dictation>(`/api/v1/admin/dictations/${String(id)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

/** GET /api/v1/admin/dictations: every dictation, newest first (FR-79). */
export function listDictations(): Promise<Dictation[]> {
  return apiRequest<Dictation[]>("/api/v1/admin/dictations");
}

/** DELETE /api/v1/admin/dictations/:id: removes the dictation and its mp3 (FR-87). */
export function deleteDictation(id: number): Promise<{ id: number }> {
  return apiRequest<{ id: number }>(`/api/v1/admin/dictations/${String(id)}`, { method: "DELETE" });
}
