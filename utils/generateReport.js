// utils/generateReport.js
// Generates a rich multi-cucumber HTML report after test execution

const report = require("multiple-cucumber-html-reporter");
const { generateScreenshotReport } = require("./screenshotReport");

report.generate({
  jsonDir: "reports/",
  reportPath: "reports/html-report/",
  reportName: "Playwright BDD Automation Report",
  pageTitle: "AutomationExercise – Test Report",
  displayDuration: true,
  displayReportTime: true,
  metadata: {
    browser: { name: "Chromium", version: "latest" },
    device: "Local Machine",
    platform: { name: "Ubuntu / Windows / macOS" }
  },
  customData: {
    title: "Test Execution Details",
    data: [
      { label: "Project", value: "AutomationExercise BDD Framework" },
      { label: "Release", value: "1.0.0" },
      { label: "Execution Start Time", value: new Date().toLocaleString() },
      { label: "Executed By", value: "Playwright + Cucumber" }
    ]
  }
});

console.log("📊 HTML Report generated at: reports/html-report/index.html");

// Generate screenshot report
generateScreenshotReport();
