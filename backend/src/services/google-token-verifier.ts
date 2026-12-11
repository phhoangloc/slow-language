import { OAuth2Client } from "google-auth-library";
import { AppError } from "../errors/app-error.js";
import { logger } from "../config/logger.js";

/** The part of a verified Google ID token the login needs. */
export interface GoogleIdentity {
  email: string;
  emailVerified: boolean;
}

/** Verifies a Google ID token against the configured OAuth client id (FR-42). */
export interface GoogleTokenVerifier {
  /** Returns the identity, or null when the token is not valid for this client. */
  verify(idToken: string): Promise<GoogleIdentity | null>;
}

/** Checks the token signature, audience and expiry with Google's public keys. */
export class GoogleAuthLibraryVerifier implements GoogleTokenVerifier {
  private readonly client: OAuth2Client;

  constructor(private readonly clientId: string) {
    this.client = new OAuth2Client(clientId);
  }

  async verify(idToken: string): Promise<GoogleIdentity | null> {
    try {
      const ticket = await this.client.verifyIdToken({ idToken, audience: this.clientId });
      const payload = ticket.getPayload();
      if (!payload?.email) return null;
      return { email: payload.email, emailVerified: payload.email_verified === true };
    } catch (err) {
      // An invalid or expired token is a client error. Log the reason, never the token.
      logger.warn("Google ID token rejected", {
        reason: err instanceof Error ? err.message : "unknown",
      });
      return null;
    }
  }
}

/** Used when GOOGLE_CLIENT_ID is not set: Google login is unavailable, the rest of the API works. */
export class UnconfiguredGoogleVerifier implements GoogleTokenVerifier {
  verify(): Promise<GoogleIdentity | null> {
    return Promise.reject(
      new AppError(503, "SERVICE_UNAVAILABLE", "Google login is not configured on this server."),
    );
  }
}
