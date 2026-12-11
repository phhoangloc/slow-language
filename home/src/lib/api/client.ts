import type { ErrorEnvelope, SuccessEnvelope } from "@/types/api";
import { getApiBaseUrl } from "@/lib/config/env";

/** Error raised by the API client. Carries the standard error body (functional-design.md §4.2). */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSuccessEnvelope<T>(value: unknown): value is SuccessEnvelope<T> {
  return isObject(value) && value.success === true && "data" in value;
}

function isErrorEnvelope(value: unknown): value is ErrorEnvelope {
  return (
    isObject(value) &&
    value.success === false &&
    isObject(value.error) &&
    typeof value.error.code === "string" &&
    typeof value.error.message === "string"
  );
}

async function parseJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text.length === 0) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * Calls the backend and returns `data` from the success envelope.
 *
 * - Sends `credentials: "include"` so cookies go with the request.
 * - A success envelope is returned as data whatever the HTTP status (the health `503` relies on this).
 * - An error envelope throws `ApiError` with its `code`, `message` and `details`.
 * - A request that never reaches the backend throws `ApiError` with code `NETWORK_ERROR`.
 * - `ApiConfigError` is thrown before any request when NEXT_PUBLIC_API_URL is missing.
 */
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body !== undefined && init.body !== null) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(url, { ...init, headers, credentials: "include" });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Backend unreachable");
  }

  const body = await parseJson(response);

  if (isSuccessEnvelope<T>(body)) {
    return body.data;
  }

  if (isErrorEnvelope(body)) {
    throw new ApiError(response.status, body.error.code, body.error.message, body.error.details);
  }

  throw new ApiError(
    response.status,
    "UNEXPECTED_RESPONSE",
    "Unexpected response from the backend",
  );
}

/**
 * Sends a multipart form with `XMLHttpRequest`, so the upload progress can be shown (FR-77).
 * `fetch` cannot report upload progress. The rules are the same as `apiRequest`: cookies are sent,
 * the envelope is parsed, and a request that never arrives throws `NETWORK_ERROR`.
 * `onProgress` receives the percentage (0 to 100) while the body is sent.
 */
export async function apiUploadWithProgress<T>(
  path: string,
  form: FormData,
  onProgress: (percent: number) => void,
): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;

  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Accept", "application/json");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onerror = () => {
      reject(new ApiError(0, "NETWORK_ERROR", "Backend unreachable"));
    };
    xhr.onload = () => {
      let body: unknown;
      try {
        body = JSON.parse(xhr.responseText) as unknown;
      } catch {
        body = undefined;
      }
      if (isSuccessEnvelope<T>(body)) {
        resolve(body.data);
        return;
      }
      if (isErrorEnvelope(body)) {
        reject(new ApiError(xhr.status, body.error.code, body.error.message, body.error.details));
        return;
      }
      reject(
        new ApiError(xhr.status, "UNEXPECTED_RESPONSE", "Unexpected response from the backend"),
      );
    };

    xhr.send(form);
  });
}
