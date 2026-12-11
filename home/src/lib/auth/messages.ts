import { ApiError } from "@/lib/api/client";

export const SIGNUP_CHECK_EMAIL = "Check your email to activate your account.";
export const SIGNUP_FAILED = "Sign-up failed. Try again.";
export const LOGIN_FAILED = "Log in failed. Try again.";
export const ACTIVATION_SUCCESS = "Your account is active. You can log in now.";
export const ACTIVATION_INVALID = "This link is not valid or has expired.";

export interface SignupError {
  /** The field the message belongs to, when the error is about one field. */
  field?: "username" | "email";
  message: string;
}

/** Maps a sign-up failure to a field message (FR-43). Other errors get the generic message. */
export function signupError(err: unknown): SignupError {
  if (err instanceof ApiError && err.code === "USERNAME_TAKEN") {
    return { field: "username", message: "This username is already taken." };
  }
  if (err instanceof ApiError && err.code === "EMAIL_TAKEN") {
    return { field: "email", message: "This email is already registered." };
  }
  return { message: SIGNUP_FAILED };
}

/** Maps a login failure to the message of FR-44. Raw backend text is never shown. */
export function loginError(err: unknown): string {
  if (!(err instanceof ApiError)) return LOGIN_FAILED;
  switch (err.code) {
    case "INVALID_CREDENTIALS":
      return "Email or password is incorrect";
    case "ACCOUNT_NOT_ACTIVE":
      return "Confirm your email first. Check your inbox for the activation link.";
    case "ACCOUNT_BANNED":
      return "This account cannot log in.";
    default:
      return LOGIN_FAILED;
  }
}

/** Maps a Google login failure (FR-42). Account state errors reuse the login messages (FR-39). */
export function googleLoginError(err: unknown): string {
  if (err instanceof ApiError && err.code === "INVALID_GOOGLE_TOKEN") {
    return "The Google sign-in could not be verified. Try again.";
  }
  if (err instanceof ApiError && err.code === "SERVICE_UNAVAILABLE") {
    return "Google login is not available right now.";
  }
  return loginError(err);
}
