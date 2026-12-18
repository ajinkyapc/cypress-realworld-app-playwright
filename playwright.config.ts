import { defineConfig, devices } from "@playwright/test";
import { apiURL, appURL } from "./playwright/urls";

const serverEnv = { PORT: appURL.port, VITE_BACKEND_PORT: apiURL.port };

export default defineConfig({
  testDir: "./playwright/specs",
  // Every test resets the same database, so tests must run one at a time.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: appURL.origin,
    locale: "en-US",
    testIdAttribute: "data-test",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      name: "RWA frontend",
      command: `node node_modules/vite/bin/vite.js --port ${appURL.port} --strictPort`,
      url: appURL.origin,
      env: serverEnv,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      name: "RWA backend",
      command:
        "node -r dotenv/config node_modules/ts-node/dist/bin.js -P tsconfig.tsnode.json --files backend/app.ts",
      url: apiURL.origin,
      env: { ...serverEnv, NODE_ENV: "test", RWA_IN_MEMORY_DB: "true" },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
