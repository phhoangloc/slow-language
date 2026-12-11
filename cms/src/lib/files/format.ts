import { IMAGE_EXTENSIONS } from "./slug";

/** Accepted types for the file inputs: the same list as the backend (file-requirement.md UA-22). */
export const FILE_ACCEPT =
  ".png,.jpg,.jpeg,.gif,.webp,.pdf,.txt,.md,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.mp3";

/** Human-readable size: bytes, KB or MB (FR-65, FR-70). */
export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${String(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** True for audio types, shown with a music note instead of a document icon (FR-69, FR-70). */
export function isAudioExtension(extension: string): boolean {
  return extension.toLowerCase() === "mp3";
}

/** True for the types shown as an image preview (FR-69, FR-70). */
export function isImageExtension(extension: string): boolean {
  return IMAGE_EXTENSIONS.includes(extension.toLowerCase());
}

/** Lower-case extension of a file name, or "" when it has none. */
export function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot > 0 ? fileName.slice(dot + 1).toLowerCase() : "";
}
