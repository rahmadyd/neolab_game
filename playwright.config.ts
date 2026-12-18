import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 120000,
  use: { channel: "chrome", baseURL: "http://127.0.0.1:3217" },
  globalSetup: "./tests/server.ts",
});
