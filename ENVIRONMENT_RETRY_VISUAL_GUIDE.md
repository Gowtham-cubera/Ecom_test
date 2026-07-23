# Environment Switching, Test Retry, and Visual Testing Guide

This guide covers three enterprise-grade features added to the Playwright BDD framework: **Environment Switching**, **Test Retry Mechanism**, and **Visual Testing**.

---

## Table of Contents

1. [Environment Switching](#environment-switching)
2. [Test Retry Mechanism](#test-retry-mechanism)
3. [Visual Testing](#visual-testing)
4. [Integration Examples](#integration-examples)
5. [Quick Reference](#quick-reference)

---

## Environment Switching

### Overview

Environment switching allows you to run tests against different environments (dev, staging, prod) with environment-specific configurations, URLs, and test data.

### Architecture

```
config/
├── config.js (loads active environment config)
├── environments.js (environment definitions)
└── ...

utils/
├── environmentManager.js (handles env switching)
└── ...

test-data/
├── dev/
│   ├── loginData.json
│   └── signupData.json
├── staging/
│   ├── loginData.json
│   └── signupData.json
└── prod/
    ├── loginData.json
    └── signupData.json

.env (contains ENVIRONMENT=dev selector)
```

### Environment Definitions

Each environment has its own configuration in `config/environments.js`:

```javascript
{
  dev: {
    name: "Development",
    baseUrl: "https://automationexercise.com",
    apiUrl: "https://api-dev.automationexercise.com",
    timeout: 30000,
    slowMo: 50,
    headless: false,
    testDataPath: "test-data/dev",
    screenshot: { onFailure: true, baseline: "visual-baselines/dev" }
  },
  // staging and prod configurations...
}
```

### Setting Active Environment

#### Method 1: Environment Variable in .env

```bash
# .env
ENVIRONMENT=dev    # or staging, prod
```

#### Method 2: Command Line Override

On Windows PowerShell:
```powershell
$env:ENVIRONMENT='dev'; npm test
```

On Linux/Mac:
```bash
ENVIRONMENT=dev npm test
```

#### Method 3: Programmatic (in code)

```javascript
const EnvironmentManager = require("./utils/environmentManager");
EnvironmentManager.setEnvironment("staging");
```

### Using Environment-Specific URLs

The config.js automatically loads the active environment's baseUrl:

```javascript
const config = require("../config/config");
await this.page.goto(config.baseUrl);  // Uses current environment's URL
```

### Running Tests in Different Environments

```bash
# Dev environment (default)
npm run test:dev

# Staging environment
npm run test:staging

# Production environment
npm run test:prod

# Parallel execution in specific environment
npm run test:dev:parallel
npm run test:staging:parallel
npm run test:prod:parallel
```

### Environment-Specific Test Data

Test data is automatically loaded from the active environment's directory:

Each environment has its own `test-data/{environment}/` folder:
```
test-data/dev/loginData.json
test-data/staging/loginData.json
test-data/prod/loginData.json
```

In step definitions, automatically load from active environment:

```javascript
const testDataLoader = require("../utils/testDataLoader");

When("User enters valid email and password", async function () {
  const loginData = testDataLoader.loadTestData("loginData");
  await enterEmail(loginData.email);
  await enterPassword(loginData.password);
});
```

### EnvironmentManager API

```javascript
const EnvironmentManager = require("../utils/environmentManager");

// Get current environment config
const config = EnvironmentManager.getEnvironmentConfig();

// Set environment
EnvironmentManager.setEnvironment("staging");

// Get specific environment properties
const baseUrl = EnvironmentManager.getBaseUrl();
const apiUrl = EnvironmentManager.getApiUrl();
const timeout = EnvironmentManager.getTimeout();
const isHeadless = EnvironmentManager.isHeadless();
const baselinePath = EnvironmentManager.getBaselinePath();

// List available environments
const envs = EnvironmentManager.getAvailableEnvironments(); // ["dev", "staging", "prod"]

// Print environment info (displays in test output)
EnvironmentManager.printEnvironmentInfo();
```

### Use Cases

**Development Testing:**
```bash
npm run test:dev
# Fast feedback with visual output, longer timeouts, relaxed settings
```

**CI/CD Pipeline (Staging):**
```bash
npm run test:staging:parallel
# Headless, medium timeouts, parallel execution
```

**Production Verification:**
```bash
npm run test:prod
# Headless, strict timeouts, careful execution
```

---

## Test Retry Mechanism

### Overview

Automatic retry mechanism retries failed scenarios to handle flaky tests. Scenarios tagged with `@flaky` are automatically retried a specified number of times.

### Architecture

The retry mechanism is built into Cucumber.js profiles (in `cucumber.js`):

```javascript
profiles: {
  retry: {
    retry: 2,                           // Retry 2 times on failure
    retryTagFilter: "@flaky"            // Only retry @flaky scenarios
  },
  parallelRetry: {
    parallel: 4,                        // 4 parallel workers
    retry: 2,                           // + 2 retries per scenario
    retryTagFilter: "@flaky"            // For @flaky scenarios only
  }
}
```

### Marking Scenarios as Flaky

Add the `@flaky` tag to scenarios that are known to be occasionally unstable:

```gherkin
@flaky
Scenario: Reliable despite occasional network delays
  Given User launches the application
  When User performs flaky action
  Then Result should be verified
```

### Running Tests with Retry

```bash
# Retry @flaky scenarios 2 times on failure
npm run test:retry

# Retry with parallel execution (4 workers + 2 retries)
npm run test:parallel-retry

# Legacy command for specific tags
npm run test:flaky
```

### How Retry Works

```
Test Run Start
│
├─── Scenario 1 (no @flaky tag)
│    └─── Runs once, fails → FAILED ❌
│
├─── Scenario 2 (@flaky tag)
│    ├─── Attempt 1: FAILED ❌
│    ├─── Attempt 2: PASSED ✅ → PASSED
│
└─── Scenario 3 (@flaky tag)
     ├─── Attempt 1: FAILED ❌
     ├─── Attempt 2: FAILED ❌ → FAILED
```

### Output Format

```
▶️  Starting: "Flaky scenario example"
  ✅ First step passes
  ❌ Second step fails
  🔄 Retrying scenario (attempt 2 of 2)
  ✅ First step passes
  ✅ Second step passes
✅ Scenario PASSED
```

### Best Practices

1. **Only Mark Truly Flaky Scenarios**: Only use `@flaky` for scenarios that genuinely have occasional failures (e.g., timing issues, network delays)

2. **Fix Root Causes**: Use retries as a workaround while you fix the underlying issue

3. **Monitor Retry Patterns**: Track which scenarios need retry most often - these are candidates for refactoring

4. **Retry Configuration**: Adjust retry count in `cucumber.js` based on needs:
   ```javascript
   retry: 3  // More retries for very flaky scenarios
   ```

5. **Combine with Hooks**: Ensure hooks handle repeated execution correctly

### Retry Hook Awareness

The hooks automatically detect @flaky tagged scenarios:

```javascript
Before(async function (scenario) {
  const hasFlaky = scenario.pickle.tags.some(tag => tag.name === "@flaky");
  if (hasFlaky) {
    console.log(`🔄 Scenario marked as @flaky - will retry on failure`);
  }
});
```

### Environment Variables

Configure retry behavior in `.env`:

```bash
# In .env (though retry is configured in cucumber.js profiles)
# Retry settings are in cucumber.js profiles, not .env
# But you can conditional enable retry based on environment:

RETRY_ENABLED=true
RETRY_COUNT=2
```

---

## Visual Testing

### Overview

Visual testing captures screenshots of UI components and compares them against baseline images to detect unintended visual changes (visual regression).

### Features

- **Baseline Capture**: Create reference screenshots when UI changes are approved
- **Visual Regression**: Automatically compare current screenshots against baselines
- **Environment-Specific Baselines**: Maintain separate baselines per environment
- **HTML Reports**: Generate visual comparison reports
- **Batch Operations**: Clean baselines for resetting

### Architecture

```
visual-baselines/
├── dev/
│   ├── login_test/
│   │   ├── login_form_baseline.png
│   │   ├── login_form_actual.png
│   │   └── ...
│   └── ...
├── staging/
│   └── ...
└── prod/
    └── ...

reports/
└── visual-report-*.html (generated comparison reports)
```

### VisualTesting API

The `utils/visualTesting.js` class provides all visual testing methods:

```javascript
const VisualTesting = require("../utils/visualTesting");

// Take a screenshot and save as baseline
await VisualTesting.createBaseline(page, "Login Test", "login form");

// Take a screenshot for comparison
await VisualTesting.captureActual(page, "Login Test", "login form");

// Compare current screenshot against baseline
const result = await VisualTesting.compareScreenshots(page, "Login Test", "login form");

// Generate HTML report
const reportPath = VisualTesting.generateVisualReport("Login Test");

// Clean all baseline screenshots for a test
VisualTesting.cleanBaselineForTest("Login Test");
```

### Workflow: Create Visual Test

#### Step 1: Mark Scenario with @visual Tag

```gherkin
@visual
Scenario: Visual test for login form
  Given User launches the application
  When User clicks on login link
  Then Login form should be visible
```

#### Step 2: Capture Initial Baseline

Create first-time baselines:
```bash
npm run test:visual
```

This captures all screenshots and saves them as `*_baseline.png`:
```
✅ Baseline screenshot created: visual-baselines/dev/login_test/login_form_baseline.png
```

#### Step 3: Use in Step Definitions

```javascript
// step-definitions/visualSteps.js
const { Given, When, Then } = require("@cucumber/cucumber");
const VisualTesting = require("../utils/visualTesting");

Given("User is on login page", async function () {
  await this.page.goto("https://automationexercise.com");
  // Capture baseline on first run
  await VisualTesting.createBaseline(this.page, "Login Test", "login page");
});

Then("Login form should match baseline", async function () {
  const result = await VisualTesting.compareScreenshots(this.page, "Login Test", "login form", 0);
  
  if (!result.passed) {
    console.warn("⚠️  Visual regression detected!");
    // Optionally fail the test
    if (result.error) throw new Error(`Visual comparison failed: ${result.error}`);
  }
});
```

#### Step 4: Run Comparison Tests

```bash
npm test  # Default run - captures actuals and compares against baselines
```

### Comparison Result Object

```javascript
{
  passed: true,           // Screenshots match
  diff: 0,                // 0% difference
  baseline: "/path/...",  // Baseline file path
  actual: "/path/..."     // Actual file path
}

// On failure:
{
  passed: false,
  diff: 100,
  reason: "Baseline missing",  // or "Screenshots differ"
  baseline: "/path/...",
  actual: "/path/..."
}
```

### Visual Regression Report

Generate an HTML report comparing baselines and actuals:

```javascript
// In your step definition or test script
const reportPath = VisualTesting.generateVisualReport("Login Test");
// Opens: reports/visual-report-login_test.html
```

The report shows side-by-side comparison:
```
┌─────────────────────────────────────┐
│ ✅ Baseline    │    🔍 Actual       │
│                │                     │
│  [screenshot]  │  [screenshot]       │
│                │                     │
└─────────────────────────────────────┘
```

### Environment-Specific Baselines

Baselines are automatically stored in environment-specific directories:

```bash
# Dev environment baselines
npm run test:dev
# Saves to: visual-baselines/dev/...

# Staging environment baselines  
npm run test:staging
# Saves to: visual-baselines/staging/...

# Production environment baselines
npm run test:prod
# Saves to: visual-baselines/prod/...
```

### Use Cases

**Scenario 1: Build Baselines for New Feature**

```bash
# First time: capture baselines
npm run test:visual

# Then switch to normal comparison mode
# Change in .env: CREATE_VISUAL_BASELINES=false
npm test
```

**Scenario 2: Detect Visual Regressions**

```bash
# Run and compare against existing baselines
npm test  # Uses @visual tagged scenarios

# Visual comparison results in reports/visual-report-*.html
```

**Scenario 3: Update Baselines After Approved UI Change**

```bash
# Designer approves new UI design
npm run test:visual  # Rebuild baselines

# Then run comparison mode
npm test  # Validates new screenshots match
```

**Scenario 4: Environment-Specific Visual Validation**

```bash
# Validate dev environment
npm run test:dev  # Uses dev baselines

# Validate staging environment
npm run test:staging  # Uses staging baselines

# Validate production
npm run test:prod  # Uses prod baselines
```

### Visual Testing Best Practices

1. **Use Explicit Wait Before Capture**:
   ```javascript
   await page.waitForLoadState("domcontentloaded");
   await page.waitForSelector(".form-complete");
   await VisualTesting.captureActual(page, "Test", "step");
   ```

2. **Mask Dynamic Elements**:
   If comparing dynamic content (timestamps, random IDs), consider capturing only static sections

3. **Organize by Component**:
   Structure baseline names by component:
   - `login_form` (not just `form`)
   - `product_card_detail` (not just `detail`)
   - `checkout_summary` (not just `summary`)

4. **Screenshot at Standard Resolutions**:
   Use consistent viewport sizes (1280x720 default) for reliable comparisons

5. **Regenerate Baselines Regularly**:
   After intentional design updates, regenerate baselines:
   ```bash
   npm run test:visual  # Recreate baselines
   ```

6. **Review Reports**: Always review `visual-report-*.html` files to confirm changes before accepting

### Troubleshooting Visual Tests

**Missing Baseline**
```
⚠️  Baseline screenshot not found: visual-baselines/dev/test_name/screenshot_baseline.png
ℹ️  Run createBaseline() first to establish baseline
```
→ Run `npm run test:visual` to create baselines

**Screenshots Differ**
```
⚠️  Screenshots differ: login_form
```
→ Verify this is an intentional change, then regenerate baselines: `npm run test:visual`

**All Elements Not Visible**
```
// Before capture, wait for all elements
await page.waitForLoadState("domcontentloaded");
await page.waitForSelector(".dynamic-content");
```

---

## Integration Examples

### Example 1: Cross-Environment Testing with Retry

Run tests in staging environment with retry for flaky scenarios:

```bash
npm run test:staging:parallel
# or with retry
npm run test:staging -- --profile parallelRetry
```

### Example 2: Visual Testing in Step Definition

```javascript
// step-definitions/loginSteps.js
const VisualTesting = require("../utils/visualTesting");

Then("Login form should be visible and match baseline", async function () {
  await this.helpers.waitForVisible("[data-testid='login-form']");
  
  // Compare visual appearance
  const result = await VisualTesting.compareScreenshots(
    this.page, 
    "Login Scenarios",
    "login form visibility"
  );
  
  if (!result.passed && result.reason !== "Baseline missing") {
    console.warn("⚠️  Visual regression detected - UI may have changed");
  }
});
```

### Example 3: Create Environment with Custom Configuration

```bash
# Add new environment in config/environments.js
# Then use it:
ENVIRONMENT=custom npm test

# Or set programmatically:
# const EnvironmentManager = require("./utils/environmentManager");
# EnvironmentManager.setEnvironment("custom");
```

### Example 4: Conditional Retry Based on Tag

```gherkin
@flaky
@retry-2
Scenario: Scenario that sometimes times out
  Given User launches the application
  When User performs action that occasionally fails
  Then Result should be verified
```

Then in hooks, check for retry count:
```javascript
Before(async function (scenario) {
  const retryTag = scenario.pickle.tags.find(tag => tag.name.match(/@retry-\d+/));
  if (retryTag) {
    const count = parseInt(retryTag.name.match(/\d+/)[0]);
    console.log(`Will retry ${count} times on failure`);
  }
});
```

---

## Quick Reference

### Commands Summary

```bash
# Environment Switching
npm run test:dev                # Run in dev environment
npm run test:staging            # Run in staging environment
npm run test:prod               # Run in production environment

# With Parallel
npm run test:dev:parallel       # Dev + parallel execution
npm run test:staging:parallel   # Staging + parallel execution
npm run test:prod:parallel      # Prod + parallel execution

# Test Retry
npm run test:retry              # Run @flaky scenarios with 2 retries
npm run test:parallel-retry     # Parallel + retry combined
npm run test:flaky              # Legacy flaky execution

# Visual Testing
npm run test:visual             # Capture baselines
npm run test:visual-compare     # Compare against baselines (@visual)

# Standard
npm test                        # Default sequential execution
npm report                      # Generate HTML report
```

### Environment Configuration

```javascript
// How to get environment info in code
const EnvironmentManager = require("./utils/environmentManager");
const config = require("./config/config");

console.log(EnvironmentManager.getAvailableEnvironments());  // ["dev", "staging", "prod"]
console.log(config.baseUrl);                                 // Current env's base URL
console.log(EnvironmentManager.getBaselinePath());          // Visual baseline dir
```

### File Locations

```
Framework Structure:
config/
  ├── config.js                 # Main config loader
  ├── environments.js           # Environment definitions
  └── [custom configs]

utils/
  ├── environmentManager.js     # Environment management
  ├── visualTesting.js         # Visual testing utilities
  ├── testDataLoader.js        # Test data loading
  └── helpers.js               # Common helpers

test-data/
  ├── dev/
  ├── staging/
  └── prod/
      ├── loginData.json
      └── signupData.json

visual-baselines/
  ├── dev/
  ├── staging/
  └── prod/
      └── [test_name]/
          ├── screenshot_baseline.png
          └── screenshot_actual.png

reports/
  ├── cucumber-report.html
  └── visual-report-*.html
```

### Error Reference

| Error | Cause | Solution |
|-------|-------|----------|
| Invalid environment | `ENVIRONMENT` has invalid value | Use: dev, staging, or prod |
| Baseline missing | No baseline screenshot exists | Run `npm run test:visual` |
| Screenshots differ | Visual regression detected | Run `npm run test:visual` if intentional |
| Timeout | Environment timeout too low | Increase `timeout` in environments.js |
| Retry not working | Scenario not tagged with `@flaky` | Add `@flaky` tag to scenario |

---

## Summary

| Feature | Command | Purpose |
|---------|---------|---------|
| **Environment Switching** | `npm run test:dev/staging/prod` | Run tests against specific environment |
| **Test Retry** | `npm run test:retry` | Automatically retry @flaky scenarios |
| **Visual Testing** | `npm run test:visual` | Capture and compare UI screenshots |
| **Combined** | `npm run test:staging:parallel` | Staging + environment + parallel |

All three features work together seamlessly for enterprise-grade test automation!
