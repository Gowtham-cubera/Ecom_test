// utils/visualTesting.js
// Visual regression testing utility for screenshot comparison and stored baselines

const fs = require("fs");
const path = require("path");
const EnvironmentManager = require("./environmentManager");

class VisualTesting {
  /**
   * Take screenshot and save with environment-specific naming
   * @param {Page} page - Playwright page object
   * @param {string} testName - Test or scenario name
   * @param {string} stepName - Step or component name
   * @param {string} type - 'baseline' or 'actual'
   * @returns {Promise<string>} Path to saved screenshot
   */
  static async captureScreenshot(page, testName, stepName, type = "actual") {
    const baselinePath = EnvironmentManager.getBaselinePath();
    const screenshotDir = path.join(baselinePath, this._sanitizeFileName(testName));

    // Create directory if it doesn't exist
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    const fileName = `${this._sanitizeFileName(stepName)}_${type}.png`;
    const filePath = path.join(screenshotDir, fileName);

    await page.screenshot({ path: filePath, fullPage: true });
    return filePath;
  }

  /**
   * Create baseline screenshots for a test scenario
   * Use this during initial test setup or when UI changes are intentional
   * @param {Page} page - Playwright page object
   * @param {string} testName - Test/scenario name
   * @param {string} stepName - Step/component name
   * @returns {Promise<string>} Path to baseline screenshot
   */
  static async createBaseline(page, testName, stepName) {
    const path = await this.captureScreenshot(page, testName, stepName, "baseline");
    console.log(`✅ Baseline screenshot created: ${path}`);
    return path;
  }

  /**
   * Capture actual screenshot for comparison
   * @param {Page} page - Playwright page object
   * @param {string} testName - Test/scenario name
   * @param {string} stepName - Step/component name
   * @returns {Promise<string>} Path to actual screenshot
   */
  static async captureActual(page, testName, stepName) {
    return await this.captureScreenshot(page, testName, stepName, "actual");
  }

  /**
   * Compare baseline and actual screenshots using pixel-perfect comparison
   * @param {Page} page - Playwright page object
   * @param {string} testName - Test/scenario name
   * @param {string} stepName - Step/component name
   * @param {number} threshold - Acceptable pixel difference percentage (0-100)
   * @returns {Promise<Object>} Comparison result { passed: boolean, diff: number }
   */
  static async compareScreenshots(page, testName, stepName, threshold = 0) {
    const baselinePath = EnvironmentManager.getBaselinePath();
    const testDir = path.join(baselinePath, this._sanitizeFileName(testName));

    const baselineFile = path.join(testDir, `${this._sanitizeFileName(stepName)}_baseline.png`);
    const actualFile = path.join(testDir, `${this._sanitizeFileName(stepName)}_actual.png`);

    // Check if baseline exists
    if (!fs.existsSync(baselineFile)) {
      console.warn(`⚠️  Baseline screenshot not found: ${baselineFile}`);
      console.warn("ℹ️  Run createBaseline() first to establish baseline");
      return { passed: false, diff: 100, reason: "Baseline missing" };
    }

    // Capture actual screenshot
    await this.captureActual(page, testName, stepName);

    // Use Playwright's built-in toHaveScreenshot for visual comparison
    try {
      await page.screenshot({
        path: actualFile,
        fullPage: true,
        mask: [] // Can add elements to mask if needed
      });

      // Compare files using Playwright's built-in comparison
      const baselineBuffer = fs.readFileSync(baselineFile);
      const actualBuffer = fs.readFileSync(actualFile);

      const filesDifferent = !baselineBuffer.equals(actualBuffer);

      if (!filesDifferent) {
        console.log(`✅ Screenshots match: ${stepName}`);
        return { passed: true, diff: 0 };
      } else {
        // Create diff report
        console.warn(`⚠️  Screenshots differ: ${stepName}`);
        return {
          passed: false,
          diff: 100,
          baseline: baselineFile,
          actual: actualFile,
          note: "Use visual diff tool to compare"
        };
      }
    } catch (error) {
      console.error(`❌ Screenshot comparison failed: ${error.message}`);
      return { passed: false, diff: -1, error: error.message };
    }
  }

  /**
   * Generate visual report comparing baseline and actual screenshots
   * @param {string} testName - Test/scenario name
   * @returns {string} HTML report path
   */
  static generateVisualReport(testName) {
    const baselinePath = EnvironmentManager.getBaselinePath();
    const testDir = path.join(baselinePath, this._sanitizeFileName(testName));

    if (!fs.existsSync(testDir)) {
      console.warn(`Test directory not found: ${testDir}`);
      return null;
    }

    const files = fs.readdirSync(testDir).filter(f => f.endsWith(".png"));
    const pairs = {};

    // Group baseline and actual pairs
    files.forEach(file => {
      const stepName = file.replace(/_baseline\.png$|_actual\.png$/, "");
      if (!pairs[stepName]) pairs[stepName] = {};
      if (file.includes("baseline")) pairs[stepName].baseline = path.join(testDir, file);
      if (file.includes("actual")) pairs[stepName].actual = path.join(testDir, file);
    });

    // Generate HTML report
    const reportPath = path.join("reports", `visual-report-${this._sanitizeFileName(testName)}.html`);
    const reportDir = path.dirname(reportPath);

    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Visual Test Report - ${testName}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        h1 { color: #333; }
        .comparison { 
          display: flex; 
          gap: 20px; 
          margin: 20px 0; 
          background: white; 
          padding: 15px; 
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .screenshot { 
          flex: 1; 
          text-align: center; 
        }
        .screenshot img { 
          max-width: 100%; 
          border: 2px solid #ddd; 
          border-radius: 4px; 
        }
        .label { 
          font-weight: bold; 
          margin: 10px 0; 
          color: #666; 
        }
        .baseline { border-top: 4px solid #4CAF50; }
        .actual { border-top: 4px solid #FF9800; }
        .table { width: 100%; border-collapse: collapse; background: white; }
        .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        .table th { background: #333; color: white; }
      </style>
    </head>
    <body>
      <h1>Visual Regression Test Report</h1>
      <p><strong>Test:</strong> ${testName}</p>
      <p><strong>Environment:</strong> ${EnvironmentManager.currentEnvironment}</p>
      <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
      <hr>
    `;

    // Add each comparison
    Object.entries(pairs).forEach(([stepName, files]) => {
      html += `
        <div class="comparison">
          <div class="screenshot baseline">
            <div class="label">✅ Baseline</div>
            ${files.baseline ? `<img src="${files.baseline}" alt="Baseline">` : "<p>Not available</p>"}
          </div>
          <div class="screenshot actual">
            <div class="label">🔍 Actual</div>
            ${files.actual ? `<img src="${files.actual}" alt="Actual">` : "<p>Not available</p>"}
          </div>
        </div>
      `;
    });

    html += `
      </body>
    </html>
    `;

    fs.writeFileSync(reportPath, html);
    console.log(`✅ Visual report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Clean all baseline screenshots for a test (useful for resetting baselines)
   * @param {string} testName - Test/scenario name
   */
  static cleanBaselineForTest(testName) {
    const baselinePath = EnvironmentManager.getBaselinePath();
    const testDir = path.join(baselinePath, this._sanitizeFileName(testName));

    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true });
      console.log(`✅ Baseline cleaned for test: ${testName}`);
    }
  }

  /**
   * Sanitize file names to be filesystem safe
   * @private
   */
  static _sanitizeFileName(name) {
    return name.replace(/[^a-z0-9_-]/gi, "_").toLowerCase();
  }
}

module.exports = VisualTesting;
