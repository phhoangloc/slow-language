import type { NextFunction, Request, Response } from "express";
import { errorBody } from "../utils/api-response.js";

/** Runs after all routes: any unmatched request gets a 404 in the error envelope. */
export function notFoundMiddleware(req: Request, res: Response, _next: NextFunction): void {
  res.status(404).json(errorBody("NOT_FOUND", `Route ${req.method} ${req.originalUrl} not found`));
}
