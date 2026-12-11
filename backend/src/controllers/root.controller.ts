import { readFileSync } from "node:fs";
import type { Request, Response } from "express";
import { API_PREFIX } from "../routes/index.js";
import { ok } from "../utils/api-response.js";

interface PackageInfo {
  name: string;
  version: string;
}

// src/controllers/ or dist/controllers/ → two levels up is the backend folder.
const pkg = JSON.parse(
  readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
) as PackageInfo;

export class RootController {
  /** GET /. Basic information about the API. */
  getInfo = (_req: Request, res: Response): void => {
    ok(res, { name: "backend", version: pkg.version, apiBase: API_PREFIX });
  };
}
