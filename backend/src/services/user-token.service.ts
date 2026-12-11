import { JwtTokenService, type JwtTokenOptions, type TokenService } from "./token.service.js";

/**
 * Token service for user sessions. Same HS256 signing as admin tokens, but the audience is "user",
 * so an admin token is refused here and a user token is refused for admin routes (UA-13).
 */
export function createUserTokenService(options: Omit<JwtTokenOptions, "audience">): TokenService {
  return new JwtTokenService({ ...options, audience: "user" });
}
