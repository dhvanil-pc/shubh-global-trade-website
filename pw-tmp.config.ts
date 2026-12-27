import config from "./playwright.config";
// Temporary: uses the servers that are already running.
export default { ...config, webServer: undefined, outputDir: process.env.PW_OUT };
