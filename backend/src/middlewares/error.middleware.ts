import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error.js";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { errorBody } from "../utils/api-response.js";

/** Converts any thrown error into the standard error envelope. Must be the last middleware. */
export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json(errorBody(err.code, err.message, err.details));
    return;
  }

  // Malformed JSON bodies are raised by express.json() as SyntaxError with status 400.
  if (isBodyParserError(err)) {
    res.status(400).json(errorBody("BAD_REQUEST", "Malformed JSON request body"));
    return;
  }

  logger.error("Unhandled error", { error: err instanceof Error ? err.stack : String(err) });
  const message =
    env.NODE_ENV === "production" || !(err instanceof Error)
      ? "Internal server error"
      : err.message;
  res.status(500).json(errorBody("INTERNAL_ERROR", message));
}

function isBodyParserError(err: unknown): err is SyntaxError & { status: number } {
  return (
    err instanceof SyntaxError && "status" in err && (err as { status?: unknown }).status === 400
  );
}
