import { defineConfig } from "@playwright/test";

const baseURL = process.env.KHE_WEB_URL ?? "http://127.0.0.1:3207";

export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  expect: { timeout: 8_000 },
  use: { baseURL, trace: "retain-on-failure" },
  webServer: process.env.KHE_WEB_URL
    ? undefined
    : {
        command: "npm run dev -- --hostname 127.0.0.1 --port 3207",
        url: baseURL,
        reuseExistingServer: true,
        timeout: 90_000,
      },
});
