import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  use: { channel: process.env.CI ? undefined : "chrome" },
});
