import { describe, expect, it } from "vitest";
import { HealthService } from "../src/services/health.service.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";

describe("HealthService", () => {
  it("reports ok and database up when the repository pings successfully", async () => {
    const service = new HealthService(new FakeHealthRepository(true));

    const status = await service.getStatus();

    expect(status.status).toBe("ok");
    expect(status.database).toBe("up");
    expect(typeof status.uptimeSeconds).toBe("number");
  });

  it("reports error and database down when the repository cannot ping", async () => {
    const service = new HealthService(new FakeHealthRepository(false));

    const status = await service.getStatus();

    expect(status.status).toBe("error");
    expect(status.database).toBe("down");
  });
});
