/** Thrown when required home-site configuration is missing. Raised before any request is sent. */
export class ApiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiConfigError";
  }
}

/**
 * Returns the backend base URL from NEXT_PUBLIC_API_URL (no trailing slash).
 * This is the only file in the home app that reads process.env.
 */
export function getApiBaseUrl(): string {
  // Next.js inlines NEXT_PUBLIC_* values at build time, so the access must stay literal.
  const raw = process.env.NEXT_PUBLIC_API_URL;

  if (raw === undefined || raw.trim() === "") {
    throw new ApiConfigError("Backend URL is not configured");
  }

  try {
    new URL(raw);
  } catch {
    throw new ApiConfigError("Backend URL is not a valid URL");
  }

  return raw.trim().replace(/\/+$/, "");
}
