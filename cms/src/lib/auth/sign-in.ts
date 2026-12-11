import { ApiError } from "@/lib/api/client";

export const INVALID_CREDENTIALS_MESSAGE = "Email or password is incorrect";
export const SIGN_IN_FAILED_MESSAGE = "Sign-in failed. Try again.";

export type SignInResult = { ok: true } | { ok: false; message: string };

/**
 * Runs one sign-in attempt and turns the outcome into a message for the form (FR-25).
 * Raw response bodies are never shown. `login` is injected so the rules can be tested without a server.
 */
export async function signIn(
  email: string,
  password: string,
  login: (email: string, password: string) => Promise<unknown>,
): Promise<SignInResult> {
  try {
    await login(email, password);
    return { ok: true };
  } catch (err) {
    if (err instanceof ApiError && err.code === "INVALID_CREDENTIALS") {
      return { ok: false, message: INVALID_CREDENTIALS_MESSAGE };
    }
    return { ok: false, message: SIGN_IN_FAILED_MESSAGE };
  }
}
