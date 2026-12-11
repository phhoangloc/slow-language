import type { NextFunction, Request, Response } from "express";
import type { HealthService } from "../services/health.service.js";
import { ok } from "../utils/api-response.js";

export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  /** GET /api/v1/health. 200 when the database is up, 503 when it is down (success envelope). */
  getHealth = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const status = await this.healthService.getStatus();
      ok(res, status, status.database === "up" ? 200 : 503);
    } catch (err) {
      next(err);
    }
  };
}
