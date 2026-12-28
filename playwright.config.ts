import { defineConfig, devices } from "@playwright/test";

/**
 * Run `npm run build` first. Three small servers start by themselves:
 *  - 3100: the site with nothing configured (saved product data, locked admin)
 *  - 3101: the site connected to stand-ins for Supabase, Resend and Google Gemini
 *  - 3999: those stand-ins. No real database, email service or AI is ever contacted.
 */
const BLANK = {
  SUPABASE_URL: "",
  SUPABASE_PUBLISHABLE_KEY: "",
  RESEND_API_KEY: "",
  INQUIRY_EMAIL_FROM: "",
  GEMINI_API_KEY: "",
  GEMINI_MODEL: "",
  VISITOR_IP_HEADER: "",
};
const STUB = "http://127.0.0.1:3999";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL: "http://localhost:3100", locale: "en-IN" },
  projects: [
    { name: "unit", testMatch: "unit/**/*.spec.ts" },
    { name: "site", testMatch: "e2e/**/*.spec.ts" },
  ],
  webServer: [
    { command: "npx next start -p 3100", url: "http://localhost:3100/robots.txt", env: BLANK },
    { command: "node tests/support/stub-services.mjs", url: `${STUB}/control` },
    {
      command: "npx next start -p 3101",
      url: "http://localhost:3101/robots.txt",
      env: {
        ...BLANK,
        SUPABASE_URL: STUB,
        SUPABASE_PUBLISHABLE_KEY: "stub-key",
        RESEND_API_KEY: "re_stub",
        RESEND_BASE_URL: STUB,
        INQUIRY_EMAIL_FROM: "Website <website@example.com>",
        GEMINI_API_KEY: "ai-stub",
        GEMINI_BASE_URL: STUB,
        VISITOR_IP_HEADER: "x-visitor-ip",
      },
    },
  ],
});
