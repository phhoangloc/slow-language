import { ApiError } from "@/lib/api/client";

export interface UserFormError {
  /** The field the message belongs to, when the error is about one field. */
  field?: "username" | "email";
  message: string;
}

/** Maps a failed user save to a message. Raw backend text is never shown. */
export function userFormError(err: unknown): UserFormError {
  if (!(err instanceof ApiError)) return { message: "Could not save the user. Try again." };
  switch (err.code) {
    case "USERNAME_TAKEN":
      return { field: "username", message: "This username is already taken." };
    case "EMAIL_TAKEN":
      return { field: "email", message: "This email is already registered." };
    case "NOT_FOUND":
      return { message: "This user no longer exists." };
    case "BAD_REQUEST":
      return { message: "Check the fields and try again." };
    case "UNAUTHORIZED":
      return { message: "Your session has ended. Sign in again." };
    default:
      return { message: "Could not save the user. Try again." };
  }
}
