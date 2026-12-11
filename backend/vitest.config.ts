import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // Tests never touch a real database; this value only satisfies env validation.
    env: {
      DATABASE_URL: "mysql://test:test@localhost:3306/test_db",
      CORS_ORIGIN: "http://localhost:3000,http://localhost:3001",
      JWT_ACCESS_SECRET: "test-access-secret-0123456789-abcdefghij",
      JWT_REFRESH_SECRET: "test-refresh-secret-0123456789-klmnopqrs",
      JWT_ACTIVATION_SECRET: "test-activation-secret-0123456789-tuvwxyz",
      HOME_PUBLIC_URL: "http://localhost:3000",
    },
  },
});
