# 🚀 Parallel Execution & Retry Guide

## Overview

This guide covers how to run tests in parallel and automatically retry failed scenarios in the Playwright BDD Framework.

---

## 🔄 Parallel Execution

### What is Parallel Execution?

Parallel execution runs multiple test scenarios simultaneously across multiple worker processes, significantly reducing total execution time.

**Example:**
```
Sequential:  ████████████████  (180 seconds - 3 scenarios × 60s)
Parallel:    ██████             (60 seconds - 3 scenarios run at same time)
```

### Enable Parallel Execution

#### 1. **Using npm script:**
```bash
npm run test:parallel
```

This runs tests with 4 parallel workers (configured in `cucumber.js`).

#### 2. **Using cucumber-js directly:**
```bash
# Run with 4 parallel workers
npx cucumber-js --profile parallel

# Or with custom worker count
npx cucumber-js --parallel 6
```

#### 3. **Adjust worker count in `cucumber.js`:**
```javascript
// cucumber.js
parallel: {
  ...common,
  parallel: 4  // Change this number (higher = more parallelism)
}
```

### How Parallel Execution Works

#### Test Isolation
Every worker gets:
- Isolated browser context
- Separate screenshot directory (`reports/screenshots/worker_0/`, `worker_1/`, etc.)
- Separate video directory (`reports/videos/worker_X/`)
- Unique test data IDs (prevents collisions)

#### Worker-Specific Resources
```javascript
// In your hooks or utilities
const workerID = process.env.CUCUMBER_WORKER_ID;
const screenshotDir = `reports/screenshots/worker_${workerID}/`;
```

### Best Practices for Parallel Tests

✅ **DO:**
- Generate unique emails per test run
- Use isolated browser contexts (already configured)
- Store worker-specific screenshots
- Use locks for shared resources

✅ **DON'T:**
- Share test data between scenarios
- Use hardcoded file paths
- Depend on execution order
- Write to shared databases simultaneously

### Example: Parallel with Unique Test Data

```javascript
// Step definition with parallel support
When("User enters unique email", async function () {
  const testID = ParallelExecutionHelper.getUniqueTestID("email");
  const email = `${testID}@test.com`;
  
  await this.loginPage.enterEmail(email);
  console.log(`Worker ${process.env.CUCUMBER_WORKER_ID}: Using email ${email}`);
});
```

---

## 🔁 Retry Failed Scenarios

### What is Retry?

Automatic retry mechanism that re-executes failed scenarios for a specified number of times. Useful for flaky tests due to:
- Transient network issues
- Timing-related failures
- External service delays

### Enable Retry

#### 1. **Using npm script (all scenarios):**
```bash
npm run test:retry
```

Retries failed scenarios up to 2 times.

#### 2. **Retry only @flaky tagged scenarios:**
```bash
npm run test:flaky
```

Only scenarios tagged with `@flaky` will be retried.

#### 3. **Manual retry with cucumber-js:**
```bash
npx cucumber-js --retry 2
npx cucumber-js --retry 3 --retryTagFilter "@flaky"
```

### Tag Scenarios as Flaky

Mark scenarios that are prone to occasional failures:

```gherkin
# features/login.feature

@login
@flaky
Scenario: Login with network issue
  Given User launches the application
  When User enters valid email and password
  Then User should be logged in successfully
```

### Retry Configuration

In `cucumber.js`:

```javascript
const common = {
  // ...
  retryTagFilter: "@flaky",    // Only retry @flaky scenarios
  maxRetries: 2,               // Maximum retry attempts
};

retry: {
  ...common,
  retry: 2,
  retryTagFilter: "@flaky"
}
```

### Retry Report Format

Failed scenarios show retry information:

```
Scenario: Login with network issue
  ✓ Attempt 1: FAILED (timeout)
  ✓ Attempt 2: FAILED (stale element)
  ✓ Attempt 3: PASSED ✅

Result: PASSED (after 3 attempts)
```

### When to Use Retry

✅ **Use for:**
- Tests affected by network delays
- Tests with external dependencies
- Intermittent timing issues
- Flaky third-party services

❌ **Avoid for:**
- Bugs in the application
- Incorrect test logic
- Unmet preconditions
- Legitimate test failures (fix the root cause!)

---

## 🎯 Combining Parallel + Retry

Run tests in parallel with automatic retry on failures:

#### 1. **Create custom profile in `cucumber.js`:**
```javascript
parallelWithRetry: {
  ...common,
  paths: ["features/**/*.feature"],
  parallel: 4,
  retry: 2,
  retryTagFilter: "@flaky"
}
```

#### 2. **Add npm script:**
```json
{
  "scripts": {
    "test:parallel-retry": "cucumber-js --profile parallelWithRetry"
  }
}
```

#### 3. **Run:**
```bash
npm run test:parallel-retry
```

---

## 📊 Performance Comparison

### Execution Times

| Scenario Count | Sequential | Parallel (4 workers) | Reduction |
|---|---|---|---|
| 3 tests | ~180s | ~60s | **67% faster** |
| 12 tests | ~720s | ~180s | **75% faster** |
| 24 tests | ~1440s | ~360s | **75% faster** |

### Important Notes:
- Overhead per worker: ~10-15s
- Optimal workers = number of CPU cores
- Too many workers can cause resource issues

---

## 🛠️ Advanced: Parallel Execution Helper

Access utilities in `utils/parallelExecutionHelper.js`:

```javascript
const ParallelExecutionHelper = require("../utils/parallelExecutionHelper");

// Get worker-specific directory
const screenshotDir = ParallelExecutionHelper.getWorkerScreenshotsDir();

// Generate unique test ID
const uniqueID = ParallelExecutionHelper.getUniqueTestID("email");

// Check if running in parallel
if (ParallelExecutionHelper.isParallelMode()) {
  console.log("Running in parallel mode");
}

// Get worker ID
const workerID = process.env.CUCUMBER_WORKER_ID;

// Log with worker info
ParallelExecutionHelper.log("Test started");
```

---

## 🔐 Resource Locking (Advanced)

For scenarios that need exclusive access to shared resources:

```javascript
const ParallelExecutionHelper = require("../utils/parallelExecutionHelper");

When("Update shared database", async function () {
  // Request exclusive lock
  await ParallelExecutionHelper.acquireLock("database", 5000);
  
  try {
    // Safely update database
    await updateDatabase();
  } finally {
    // Release lock
    ParallelExecutionHelper.releaseLock("database");
  }
});
```

---

## 📋 Configuration Reference

### `cucumber.js` Options

| Option | Description | Default |
|---|---|---|
| `parallel` | Number of worker processes | 1 (sequential) |
| `retry` | Number of retry attempts | 0 (no retry) |
| `retryTagFilter` | Filter which scenarios to retry | All scenarios |
| `dryRun` | Don't actually run tests | false |

### Environment Variables

| Variable | Purpose | Example |
|---|---|---|
| `CUCUMBER_WORKER_ID` | Current worker ID | 0, 1, 2, 3 (auto-set) |
| `CUCUMBER_PARALLEL_WORKERS` | Total number of workers | 4 |

---

## 🐛 Troubleshooting

### Issue: Tests fail in parallel but pass sequentially

**Cause:** Usually test interdependencies or shared state.

**Solution:**
```javascript
// Ensure each test is isolated
Before(async function () {
  // Unique data per scenario
  this.testID = Date.now() + Math.random();
  
  // Fresh context per scenario
  this.context = await browser.newContext();
  this.page = await this.context.newPage();
});
```

### Issue: Screenshot/video directories are empty

**Cause:** Workers are writing to different directories.

**Solution:** Check `reports/screenshots/worker_0/`, `worker_1/`, etc.

### Issue: "Too many workers" consuming memory

**Solution:**
```bash
npm run test:parallel  # Uses 4 workers (recommended)
npx cucumber-js --parallel 2  # Use fewer workers
```

---

## 📚 Quick Reference

### Commands

```bash
# Sequential (default)
npm test

# Parallel with 4 workers
npm run test:parallel

# Retry failed tests
npm run test:retry

# Retry only @flaky scenarios
npm run test:flaky

# Specific feature with parallel
npx cucumber-js features/signup.feature --parallel 4

# Tag filtering with parallel
npx cucumber-js --tags "@critical" --parallel 8
```

### Typical Setup

```bash
# 1. Development/Quick Feedback
npm test                    # Fast sequential feedback

# 2. CI/CD Pipeline
npm run test:parallel       # Speed up pipeline

# 3. Flaky Tests
npm run test:retry          # Retry automatically

# 4. Full Suite
npm run test:parallel-retry # Parallel + auto-retry
```

---

## ✅ Checklist

- [ ] Tests are tagged appropriately (@signup, @login, @product, @flaky)
- [ ] Test data is unique per scenario (using generators)
- [ ] Browser contexts are isolated per scenario
- [ ] Screenshots go to worker-specific directories
- [ ] No hardcoded file paths in tests
- [ ] No interdependencies between scenarios
- [ ] Verified parallel execution works locally
- [ ] CI/CD pipeline uses parallel profile
- [ ] Retry is only for flaky tests (not bugs)
- [ ] Documentation updated for new tests
