import type { HealthRepository } from "../repositories/health.repository.js";

export interface HealthStatus {
  status: "ok" | "error";
  database: "up" | "down";
  uptimeSeconds: number;
}

export class HealthService {
  constructor(private readonly healthRepository: HealthRepository) {}

  async getStatus(): Promise<HealthStatus> {
    const databaseUp = await this.healthRepository.ping();
    return {
      status: databaseUp ? "ok" : "error",
      database: databaseUp ? "up" : "down",
      uptimeSeconds: process.uptime(),
    };
  }
}
