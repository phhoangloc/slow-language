import type { z } from "zod";
import { AppError } from "../errors/app-error.js";

/** Turns a zod failure into the standard 400 BAD_REQUEST with field-level details. */
export function validate<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (result.success) return result.data;
  const details = result.error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
  throw new AppError(400, "BAD_REQUEST", "Invalid request body", details);
}
