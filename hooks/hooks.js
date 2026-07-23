// hooks/hooks.js
// Cucumber hooks – manage browser, context, page lifecycle and failure screenshots

const { Before, After, BeforeAll, AfterAll, Status, setDefaultTimeout } = require("@cucumber/cucumber");
const { chromium, firefox, webkit } = require("playwright");
const fs = require("fs");
const path = require("path");
const config = require("../config/config");
const EnvironmentManager = require("../utils/environmentManager");

// ─── Global timeout for all steps ───────────────────────────────────────────
setDefaultTimeout(config.timeout);

// ─── Module-level browser instance (shared across scenarios) ─────────────────
let browser;

// ─────────────────────────────────────────────────────────────────────────────
//  BeforeAll – Launch browser once for the entire test run
// ─────────────────────────────────────────────────────────────────────────────
BeforeAll(async function () {
  // Print environment information
  EnvironmentManager.printEnvironmentInfo();
  
  const browserType =
    config.browser === "firefox"
      ? firefox
      : config.browser === "webkit"
      ? webkit
      : chromium;

  browser = await browserType.launch({
    headless: config.headless,
    slowMo: config.slowMo,
    args: ["--start-maximized"]
  });

  console.log(`🚀 Browser launched: ${config.browser}`);
  console.log(`📍 Base URL: ${config.baseUrl}\n`);
});

// ─────────────────────────────────────────────────────────────────────────────
//  Before – Create a fresh browser context and page for each scenario
// ─────────────────────────────────────────────────────────────────────────────
Before(async function (scenario) {
  // Create isolated browser context (separate cookies, storage, etc.)
  this.context = await browser.newContext({
    viewport: config.viewport,
    recordVideo: undefined  // Set to { dir: config.videosDir } to enable video
  });

  // Create a new page within the context
  this.page = await this.context.newPage();

  // Attach page to the World so step definitions can access it
  console.log(`\n▶️  Starting: "${scenario.pickle.name}"`);
  
  // Check for @flaky tag for retry scenarios
  const hasFlaky = scenario.pickle.tags.some(tag => tag.name === "@flaky");
  if (hasFlaky) {
    console.log(`🔄 Scenario marked as @flaky - will retry on failure`);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
//  After – Take screenshot on failure, then close context
// ─────────────────────────────────────────────────────────────────────────────
After(async function (scenario) {
  const scenarioName = scenario.pickle.name;

  if (scenario.result.status === Status.FAILED) {
    console.log(`\n❌ Scenario FAILED: "${scenarioName}"`);

    // Capture and save screenshot to disk + attach to Cucumber report
    if (this.page) {
      const screenshot = await this.page.screenshot({ fullPage: true });
      
      // Create screenshots directory if it doesn't exist
      const screenshotsDir = path.join(process.cwd(), "reports", "screenshots");
      if (!fs.existsSync(screenshotsDir)) {
        fs.mkdirSync(screenshotsDir, { recursive: true });
      }
      
      // Generate unique filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, -5);
      const sanitizedScenarioName = scenarioName.replace(/[^\w\s-]/g, "").replace(/\s+/g, "_");
      const screenshotFilename = `${sanitizedScenarioName}_${timestamp}.png`;
      const screenshotPath = path.join(screenshotsDir, screenshotFilename);
      
      // Save screenshot to file
      fs.writeFileSync(screenshotPath, screenshot);
      console.log(`📸 Failure screenshot saved: reports/screenshots/${screenshotFilename}`);
      
      // Attach to Cucumber report for embedded view
      await this.attach(screenshot, "image/png");
      console.log(`📎 Failure screenshot attached to report`);
    }
  } else {
    console.log(`\n✅ Scenario PASSED: "${scenarioName}"`);
  }

  // Close page and context after each scenario
  if (this.page) await this.page.close();
  if (this.context) await this.context.close();
});

// ─────────────────────────────────────────────────────────────────────────────
//  AfterAll – Close browser after entire test run
// ─────────────────────────────────────────────────────────────────────────────
AfterAll(async function () {
  if (browser) {
    await browser.close();
    console.log("\n🛑 Browser closed.\n");
  }
});
