import type { HealthRepository } from "../../src/repositories/health.repository.js";

/** In-memory HealthRepository for tests. No database needed. */
export class FakeHealthRepository implements HealthRepository {
  constructor(private databaseUp = true) {}

  setDatabaseUp(up: boolean): void {
    this.databaseUp = up;
  }

  ping(): Promise<boolean> {
    return Promise.resolve(this.databaseUp);
  }
}
