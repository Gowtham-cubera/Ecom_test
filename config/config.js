// config/config.js
// Central configuration for the framework
// Loads environment variables from .env file
// Supports environment switching (dev/staging/prod)
// Test data is loaded separately via testDataLoader.js utility

require("dotenv").config();
const EnvironmentManager = require("../utils/environmentManager");

// ─── Get current environment configuration ──────────────────────────────────
const envConfig = EnvironmentManager.getEnvironmentConfig();

// ─── Configuration ────────────────────────────────────────────────────────
const config = {
  // Environment info
  environment: EnvironmentManager.currentEnvironment,
  environmentName: envConfig.name,

  // Browser settings (from environment or .env override)
  baseUrl: process.env.BASE_URL || envConfig.baseUrl,
  apiUrl: envConfig.apiUrl,
  browser: process.env.BROWSER || "chromium",          // chromium | firefox | webkit
  headless: process.env.HEADLESS === "true" || envConfig.headless,
  slowMo: parseInt(process.env.SLOW_MO, 10) || envConfig.slowMo,
  timeout: parseInt(process.env.TIMEOUT, 10) || envConfig.timeout,
  
  // Screenshot settings
  screenshotOnFailure: process.env.SCREENSHOT_ON_FAILURE !== "false",
  screenshotsDir: "reports/screenshots",
  videosDir: "reports/videos",
  visualBaselineDir: envConfig.screenshot.baseline,
  
  // Viewport settings
  viewport: { width: 1280, height: 720 }
};

module.exports = config;
