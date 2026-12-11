import type {
  GoogleIdentity,
  GoogleTokenVerifier,
} from "../../src/services/google-token-verifier.js";

/** Test double: maps a fake ID token to an identity. Unknown tokens are rejected (null). */
export class FakeGoogleVerifier implements GoogleTokenVerifier {
  private readonly identities = new Map<string, GoogleIdentity>();

  /** Makes `idToken` verify as the given identity. */
  setIdentity(idToken: string, identity: GoogleIdentity): void {
    this.identities.set(idToken, identity);
  }

  verify(idToken: string): Promise<GoogleIdentity | null> {
    return Promise.resolve(this.identities.get(idToken) ?? null);
  }
}
