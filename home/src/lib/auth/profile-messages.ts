import { ApiError } from "@/lib/api/client";
import { loginError } from "@/lib/auth/messages";

export const CODE_SENT_MESSAGE = "We sent a code to your current email.";
export const CODE_INVALID_MESSAGE = "The code is not valid or has expired.";
export const PROFILE_FAILED_MESSAGE = "Could not save your profile. Try again.";
export const NOTHING_TO_CHANGE_MESSAGE = "Change your username or email first.";

export interface ProfileFormError {
  /** The field the message belongs to, when the error is about one field. */
  field?: "username" | "email";
  message: string;
}

/** Maps a profile failure to a message (FR-52, FR-53, FR-54). Raw backend text is never shown. */
export function profileError(err: unknown): ProfileFormError {
  if (!(err instanceof ApiError)) return { message: PROFILE_FAILED_MESSAGE };
  switch (err.code) {
    case "USERNAME_TAKEN":
      return { field: "username", message: "This username is already taken." };
    case "EMAIL_TAKEN":
      return { field: "email", message: "This email is already registered." };
    case "INVALID_CONFIRM_CODE":
      return { message: CODE_INVALID_MESSAGE };
    case "BAD_REQUEST":
      return { message: "Check the fields and try again." };
    case "SERVICE_UNAVAILABLE":
      return { message: "The code could not be sent. Try again later." };
    case "ACCOUNT_BANNED":
    case "ACCOUNT_NOT_ACTIVE":
      return { message: loginError(err) };
    default:
      return { message: PROFILE_FAILED_MESSAGE };
  }
}
