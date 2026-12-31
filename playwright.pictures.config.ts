import base from "./playwright.config";

export default {
  ...base,
  projects: [{ name: "pictures", testMatch: "pictures/**/*.spec.ts" }],
  timeout: 300_000,
};
