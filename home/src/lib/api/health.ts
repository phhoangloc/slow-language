import type { HealthData } from "@/types/api";
import { apiRequest } from "./client";

/** GET /api/v1/health. Resolves with the health data for both 200 and 503 (see FR-34). */
export function getHealth(): Promise<HealthData> {
  return apiRequest<HealthData>("/api/v1/health");
}
