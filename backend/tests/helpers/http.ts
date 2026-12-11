/** Reads the error part of the standard error envelope with a type, since supertest bodies are `any`. */
export function errorOf(res: { body: unknown }): { code: string; details?: unknown } {
  return (res.body as { error: { code: string; details?: unknown } }).error;
}
