import { env } from "./env.js";

type Level = "debug" | "info" | "warn" | "error";

const order: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

function write(level: Level, message: string, meta?: unknown): void {
  if (order[level] < order[env.LOG_LEVEL]) return;
  const line = `${new Date().toISOString()} [${level.toUpperCase()}] ${message}`;
  const suffix = meta === undefined ? "" : ` ${JSON.stringify(meta)}`;
  if (level === "error" || level === "warn") {
    process.stderr.write(`${line}${suffix}\n`);
  } else {
    process.stdout.write(`${line}${suffix}\n`);
  }
}

export const logger = {
  debug: (message: string, meta?: unknown) => {
    write("debug", message, meta);
  },
  info: (message: string, meta?: unknown) => {
    write("info", message, meta);
  },
  warn: (message: string, meta?: unknown) => {
    write("warn", message, meta);
  },
  error: (message: string, meta?: unknown) => {
    write("error", message, meta);
  },
};
