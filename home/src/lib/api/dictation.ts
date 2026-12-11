import type { DictationPreview } from "@/types/api";
import { apiRequest, apiUploadWithProgress } from "./client";

/**
 * POST /api/v1/dictations/preview/file: a subtitle for an mp3 or mp4, nothing saved (FR-94).
 * `onProgress` receives the upload percentage (FR-77 rule, FR-95).
 */
export function previewDictationFile(
  file: File,
  onProgress: (percent: number) => void,
): Promise<DictationPreview> {
  const form = new FormData();
  form.append("file", file);
  return apiUploadWithProgress<DictationPreview>(
    "/api/v1/dictations/preview/file",
    form,
    onProgress,
  );
}

/** POST /api/v1/dictations/preview/youtube: a subtitle for one YouTube link, nothing saved (FR-94). */
export function previewDictationYoutube(url: string): Promise<DictationPreview> {
  return apiRequest<DictationPreview>("/api/v1/dictations/preview/youtube", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}
