import { defineConfig } from "@playwright/test";

const live = process.env.MLHUB_LIVE === "1";
const baseURL = live
  ? "https://mlfolio-sai.vercel.app"
  : "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: true,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 20_000 },
  reporter: process.env.GITHUB_ACTIONS ? "github" : "list",
  use: {
    baseURL,
    screenshot: "only-on-failure",
    trace: live ? "off" : "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "phone",
      use: {
        viewport: { width: 320, height: 740 },
        hasTouch: true,
        launchOptions: {
          args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
        },
      },
    },
  ],
  webServer: live ? undefined : [
    {
      command: "python -m uvicorn app.main:app --host 127.0.0.1 --port 8000",
      cwd: "../server",
      url: "http://127.0.0.1:8000/health",
    },
    {
      command: "npm run start -- --hostname 127.0.0.1 --port 3100",
      url: baseURL,
    },
  ],
});
