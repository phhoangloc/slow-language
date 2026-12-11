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
  const first = await sendJson<T>(path, init);
  if (first.status !== 401 || !canRetry(path)) return unwrap(first);
  // The access token has expired: refresh the session once and send the request again (FR-56).
  if (!(await refreshSession())) return unwrap(first);
  return unwrap(await sendJson<T>(path, init));
}

/** The result of one request: the HTTP status and either the data or the error. */
type Sent<T> =
  { status: number; ok: true; data: T } | { status: number; ok: false; error: ApiError };

function unwrap<T>(sent: Sent<T>): T {
  if (sent.ok) return sent.data;
  throw sent.error;
}

/** Auth endpoints never retry: a 401 there is an answer (a wrong password, or a dead session). */
function canRetry(path: string): boolean {
  return !path.startsWith("/api/v1/auth/");
}

/** One request with the JSON rules, without the retry. */
async function sendJson<T>(path: string, init: RequestInit): Promise<Sent<T>> {
  const url = `${getApiBaseUrl()}${path}`;

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  // JSON bodies are strings; FormData (file upload) sets its own multipart Content-Type.
  if (typeof init.body === "string") {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(url, { ...init, headers, credentials: "include" });
  } catch {
    return { status: 0, ok: false, error: new ApiError(0, "NETWORK_ERROR", "Backend unreachable") };
  }

  const body = await parseJson(response);
  return judge<T>(response.status, body);
}

/** Turns a status and a parsed body into the result: success data, or an ApiError. */
function judge<T>(status: number, body: unknown): Sent<T> {
  if (isSuccessEnvelope<T>(body)) {
    return { status, ok: true, data: body.data };
  }
  if (isErrorEnvelope(body)) {
    return {
      status,
      ok: false,
      error: new ApiError(status, body.error.code, body.error.message, body.error.details),
    };
  }
  return {
    status,
    ok: false,
    error: new ApiError(status, "UNEXPECTED_RESPONSE", "Unexpected response from the backend"),
  };
}

/**
 * Asks the backend to refresh the session. Concurrent callers share one refresh request, so a page
 * that makes several calls at once refreshes only once. Resolves `true` when the session is back.
 */
let pendingRefresh: Promise<boolean> | null = null;

export function refreshSession(): Promise<boolean> {
  pendingRefresh ??= sendJson<unknown>("/api/v1/auth/refresh", { method: "POST" })
    .then((sent) => sent.ok)
    .catch(() => false)
    .finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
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
  const first = await sendUpload<T>(path, form, onProgress);
  if (first.ok || first.status !== 401 || !canRetry(path)) return unwrap(first);
  if (!(await refreshSession())) return unwrap(first);
  return unwrap(await sendUpload<T>(path, form, onProgress));
}

/** One multipart upload, without the retry. */
function sendUpload<T>(
  path: string,
  form: FormData,
  onProgress: (percent: number) => void,
): Promise<Sent<T>> {
  const url = `${getApiBaseUrl()}${path}`;

  return new Promise<Sent<T>>((resolve) => {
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
      resolve({
        status: 0,
        ok: false,
        error: new ApiError(0, "NETWORK_ERROR", "Backend unreachable"),
      });
    };
    xhr.onload = () => {
      let body: unknown;
      try {
        body = JSON.parse(xhr.responseText) as unknown;
      } catch {
        body = undefined;
      }
      resolve(judge<T>(xhr.status, body));
    };

    xhr.send(form);
  });
}
