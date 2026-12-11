import type { Response } from "express";

export interface SuccessEnvelope<T> {
  success: true;
  data: T;
}

export interface ErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/** Sends a success envelope. Non-200 success envelopes (e.g. health 503) pass `status`. */
export function ok(res: Response, data: unknown, status = 200): void {
  const body: SuccessEnvelope<unknown> = { success: true, data };
  res.status(status).json(body);
}

/** Sends a 201 success envelope. */
export function created(res: Response, data: unknown): void {
  ok(res, data, 201);
}

export function errorBody(code: string, message: string, details?: unknown): ErrorEnvelope {
  return details === undefined
    ? { success: false, error: { code, message } }
    : { success: false, error: { code, message, details } };
}
