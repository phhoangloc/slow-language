import { ApiError } from "@/lib/api/client";

export const FILE_NOT_FOUND_MESSAGE = "File not found";
export const FILE_FAILED_MESSAGE = "Something went wrong. Try again.";

/**
 * Turns an API failure into the message a file form shows (FR-64, FR-66). Raw response bodies are
 * never shown. `field` names the input the message belongs to, when there is one.
 */
export function fileError(err: unknown): { message: string; field?: "name" } {
  if (err instanceof ApiError) {
    switch (err.code) {
      case "FILE_NAME_TAKEN":
        return { message: "A file with this name already exists", field: "name" };
      case "FILE_TOO_LARGE":
        return { message: "The file is larger than the allowed size (10 MB)." };
      case "FILE_NOT_FOUND":
        return { message: FILE_NOT_FOUND_MESSAGE };
      case "BAD_REQUEST":
        return { message: err.message };
      case "NETWORK_ERROR":
        return { message: "Backend unreachable" };
      default:
        return { message: FILE_FAILED_MESSAGE };
    }
  }
  return { message: FILE_FAILED_MESSAGE };
}
