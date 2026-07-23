<<<<<<< HEAD
# 🎭 Playwright BDD Automation Framework
### AutomationExercise.com | Playwright + Cucumber + JavaScript + POM

---

## ⭐ Key Features

✅ **Production-Ready Architecture** - Page Object Model + BDD with Cucumber  
✅ **Enterprise Security** - No hardcoded credentials, uses .env file  
✅ **Separation of Concerns** - Config, test data, and code are separate  
✅ **Advanced Error Handling** - Retry logic for flaky elements  
✅ **Real-World Robustness** - Automatic Google ad popup detection & closure  
✅ **Dynamic Test Data** - Loads from JSON with env variable replacement  
✅ **Professional Reports** - HTML & JSON reports with screenshots on failure  
✅ **Developer Friendly** - Clear code organization, comprehensive utilities  

---

## 📁 Project Structure

```
playwright-bdd-framework/
│
├── features/                          # Cucumber feature files (Gherkin syntax)
│   ├── signup.feature
│   ├── login.feature
│   └── product.feature
│
├── step-definitions/                  # Step implementations
│   ├── signupSteps.js
│   ├── loginSteps.js
│   └── productSteps.js
│
├── pages/                             # Page Object Models (POM)
│   ├── HomePage.js
│   ├── LoginPage.js
│   ├── SignupPage.js
│   └── ProductsPage.js
│
├── hooks/
│   └── hooks.js                       # Before/After/BeforeAll/AfterAll
│
├── utils/
│   ├── helpers.js                     # Reusable utilities & common methods
│   ├── testDataLoader.js              # Test data loading utility ⭐
│   └── generateReport.js              # HTML report generator
│
├── config/
│   └── config.js                      # Browser & environment settings ONLY
│
├── test-data/                         # Externalized test data (JSON files) ⭐
│   ├── signupData.json                # Signup form test data
│   ├── loginData.json                 # Login credentials (env vars)
│   └── productData.json               # Product test data
│
├── reports/                           # Auto-generated (gitignore)
│   ├── cucumber-report.json
│   ├── cucumber-report.html
│   └── screenshots/
│
├── .env                               # Sensitive credentials (git-ignored) ⭐
├── .env.example                       # Environment template
├── cucumber.js                        # Cucumber configuration
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18.x
- npm ≥ 9.x

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd playwright-bdd-framework

# 2. Install dependencies
npm install

# 3. Install Playwright browsers
npx playwright install
```

---

## ▶️ Running Tests

### Sequential (Sequential Execution)

| Command | Description |
|---|---|
| `npm test` | Run all scenarios sequentially |
| `npm run test:signup` | Run only @signup scenarios |
| `npm run test:login` | Run only @login scenarios |
| `npm run test:product` | Run only @product scenarios |
| `npm run report` | Generate HTML report |

### 🚀 Parallel Execution (Faster!)

| Command | Description |
|---|---|
| `npm run test:parallel` | Run all tests in parallel (4 workers) **~75% faster** |
| `npx cucumber-js --parallel 6` | Run with 6 parallel workers |

**Performance:** 3 tests take ~60s in parallel vs ~180s sequential

### 🔁 Automatic Retry

| Command | Description |
|---|---|
| `npm run test:retry` | Retry failed scenarios automatically (2 times) |
| `npm run test:flaky` | Retry only @flaky tagged scenarios |

**Useful for:** Flaky tests, network timeouts, transient failures

### Advanced: Parallel + Retry
```bash
# Create profile in cucumber.js and run
npx cucumber-js --profile parallel --retry 2
```

### Run with tags directly
```bash
npx cucumber-js --tags "@signup or @login"
npx cucumber-js --tags "not @product"
npx cucumber-js --tags "@flaky" --parallel 4  # Parallel + flaky only
```

---

## 📖 Advanced Topics

### [Parallel Execution & Retry Guide](./PARALLEL_EXECUTION_AND_RETRY_GUIDE.md)
Comprehensive guide covering:
- How parallel execution works
- Configuring worker count
- Automatic retry for flaky tests
- Performance optimization
- Troubleshooting
- Best practices

### [Environment Switching, Retry & Visual Testing Guide](./ENVIRONMENT_RETRY_VISUAL_GUIDE.md) ⭐ NEW
Complete guide for **three enterprise features**:

#### **1. Environment Switching** 🌍
Run tests against dev, staging, and production environments with:
- Environment-specific configurations
- Separate test data per environment
- Environment-aware URLs and timeouts
- Visual baselines per environment

Commands:
```bash
npm run test:dev                  # Development environment
npm run test:staging              # Staging environment  
npm run test:prod                 # Production environment
npm run test:dev:parallel         # Dev + parallel execution
```

#### **2. Test Retry Mechanism** 🔄
Automatic retry for flaky tests:
- Mark scenarios with `@flaky` tag
- Automatically retries 2 times on failure
- Combines with parallel execution
- Perfect for timing-sensitive tests

Commands:
```bash
npm run test:retry                # Retry @flaky scenarios (2x)
npm run test:parallel-retry       # Parallel + retry combined
npm run test:flaky                # Legacy command
```

#### **3. Visual Testing** 📸
Detect visual regressions automatically:
- Capture baseline screenshots
- Compare against actual screenshots
- Environment-specific baselines
- HTML comparison reports
- Side-by-side visual diff

Commands:
```bash
npm run test:visual               # Create baselines
npm run test:visual-compare       # Compare against baselines
npm test                          # Run with visual comparisons
```

**Full documentation with examples:** [ENVIRONMENT_RETRY_VISUAL_GUIDE.md](./ENVIRONMENT_RETRY_VISUAL_GUIDE.md) ⭐

---

## ⚙️ Configuration

### Environment Variables (`.env`)
Sensitive credentials are stored in `.env` file (git-ignored):

```env
# Application URL
BASE_URL=https://automationexercise.com

# Browser Settings
BROWSER=chromium                    # chromium | firefox | webkit
HEADLESS=false
SLOW_MO=50
TIMEOUT=30000
SCREENSHOT_ON_FAILURE=true

# Login Credentials (Sensitive - NEVER commit .env)
LOGIN_EMAIL=cubera@gmail.com
LOGIN_PASSWORD=Test@123
```

**⚠️ Important:** Copy `.env.example` to `.env` and update with your credentials!

### Browser Settings (`config/config.js`)
Configuration file handles **ONLY** environment settings:

| Key | Default | Description |
|---|---|---|
| `baseUrl` | from `BASE_URL` env var | Application URL |
| `browser` | from `BROWSER` env var | Browser: chromium / firefox / webkit |
| `headless` | from `HEADLESS` env var | Headless mode |
| `slowMo` | from `SLOW_MO` env var | Slow-motion delay (ms) |
| `timeout` | from `TIMEOUT` env var | Global step timeout (ms) |
| `screenshotOnFailure` | from env var or true | Auto screenshot on failure |

---

## 📊 Test Data Management

### Separation of Concerns Pattern

This framework follows **enterprise best practices** by separating responsibilities:

```
┌─────────────────────┐
│   config/config.js  │  → Browser & environment settings ONLY
└─────────────────────┘

┌──────────────────────────────────┐
│   utils/testDataLoader.js        │  → Loads & caches test data
└──────────────────────────────────┘
           ↓
┌──────────────────────────────────┐
│   test-data/*.json               │  → All test data files
│  - signupData.json               │
│  - loginData.json                │
│  - productData.json              │
└──────────────────────────────────┘
```

### Using Test Data

#### Load from JSON files:
```javascript
const testDataLoader = require("../utils/testDataLoader");

// Load single file
const signupData = testDataLoader.loadTestData("signupData");

// Load multiple files at once
const { loginData, productData } = testDataLoader.loadMultipleTestData(
  ["loginData", "productData"]
);

// Data is cached for performance
const cachedData = testDataLoader.getCachedData("signupData");
```

#### Example Test Data File (`test-data/signupData.json`):
```json
{
  "title": "Mr",
  "password": "Test@12345",
  "dob": { "day": "15", "month": "June", "year": "1995" },
  "firstName": "Test",
  "lastName": "User",
  "company": "TestCorp",
  "address1": "123 Main Street",
  "country": "United States",
  "state": "California",
  "city": "Los Angeles",
  "zipcode": "90001",
  "mobileNumber": "9876543210"
}
```

#### Example with Environment Variables (`test-data/loginData.json`):
```json
{
  "email": "${LOGIN_EMAIL}",
  "password": "${LOGIN_PASSWORD}"
}
```
> Placeholders `${VAR_NAME}` are replaced with environment variables at runtime!

---

## ⚙️ Configuration

## 🏗️ Framework Architecture

### Hooks (`hooks/hooks.js`)
| Hook | Responsibility |
|---|---|
| `BeforeAll` | Launches the browser once |
| `Before` | Creates isolated context + page per scenario |
| `After` | Takes screenshot on failure, closes context |
| `AfterAll` | Closes the browser |

### Page Object Model (`pages/`)
Each page class contains **only**:
- Locators (as constructor properties)
- Page actions (methods that interact with the page)

> ✅ No assertions inside POMs

### Utilities

#### **testDataLoader.js** ⭐ 
Loads and manages all test data dynamically:
- Loads JSON test data files from `test-data/` directory
- Replaces environment variable placeholders (`${VAR_NAME}`)
- Caches loaded data for performance
- Methods: `loadTestData()`, `loadMultipleTestData()`, `getCachedData()`, `clearCache()`

#### **helpers.js**
Core testing utilities organized by category:

| Category | Methods |
|---|---|
| **Wait** | `waitForVisible`, `waitForHidden`, `waitForUrl`, `waitForNavigation`, `wait` |
| **Screenshot** | `takeScreenshot`, `takeScreenshotOnFailure`, `takeElementScreenshot` |
| **Random Data** | `generateRandomEmail`, `generateRandomName`, `generateRandomPhone` |
| **Assertions** | `assertVisible`, `assertTextPresent`, `assertUrlContains`, `assertElementText` |
| **Dropdowns** | `selectDropdownByText`, `selectDropdownByValue`, `selectDropdownByIndex` |
| **Element Interaction** | `clearAndType`, `clickWithRetry`, `elementExists`, `scrollIntoView` |
| **Ad Handling** ⭐ | `closeAdPopups` (auto-closes Google Vignette & ad overlays) |

#### **Retry Logic** ⭐
Built-in retry mechanism for flaky elements:
```javascript
// Automatic retry with 500ms backoff
await helpers.clickWithRetry(selector, retries = 3);
```

#### **Ad Popup Handling** ⭐
Automatically detects and closes advertising popups:
```javascript
await helpers.closeAdPopups();  // Called automatically on navigation
```

---

## 📊 Reports

After each run:
- **JSON**: `reports/cucumber-report.json`
- **HTML**: `reports/cucumber-report.html` (built-in Cucumber HTML)
- **Rich HTML**: Run `npm run report` → `reports/html-report/index.html`
- **Screenshots**: `reports/screenshots/FAILED_<scenario>_<timestamp>.png`

---

## 📝 Writing New Tests

1. **Add a feature file** in `features/`
2. **Create step definitions** in `step-definitions/`
3. **Add a POM** in `pages/` if a new page is involved
4. **Use `Helpers`** for waits, assertions, screenshots

```javascript
// Example step
When("User does something", async function () {
  await this.myPage.someAction();
  await this.helpers.assertVisible("#element");
});
```

---

## 🧪 Test Scenarios

### 1. **Login Test** (`@login`)
- User authentication with valid credentials
- Verifies logged-in user indicator
- Checks logout button visibility
- **Steps:** 8 ✅ All Passing

### 2. **Signup Test** (`@signup`)
- Complete user registration flow
- Dynamic unique email generation (timestamp + random)
- Multi-step form filling (title, password, DOB, address)
- Account creation verification
- Auto-login after signup
- **Steps:** 12 ✅ All Passing

### 3. **Product Test** (`@product`)
- Browse products page
- View product details
- Add to cart functionality
- Cart modal verification (Continue Shopping, View Cart buttons)
- Verify product in cart
- **Steps:** 12 ✅ All Passing

**Total:** 3 scenarios, 32 steps, **all passing** ✅

---

## 🔖 Tags Reference

| Tag | Feature | Steps | Status |
|---|---|---|---|
| `@login` | User login with credentials | 8 | ✅ Passing |
| `@signup` | User registration flow | 12 | ✅ Passing |
| `@product` | Product browsing & cart | 12 | ✅ Passing |

### Run specific tags:
```bash
npm run test:signup               # Run signup only
npm run test:login                # Run login only
npm run test:product              # Run products only
npm test                          # Run all scenarios

# Advanced tag filtering
npx cucumber-js --tags "@login and not @flaky"
npx cucumber-js --tags "@signup or @product"
```

---

## 🚀 Advanced Features

### Unique Test Data Generation
Every test run generates unique email addresses to prevent data conflicts:
```javascript
// Automatically in steps
generateRandomEmail("playwright");
// Result: playwright_1778221280570_9633@mailtest.com
```

### Smart Wait Strategies
```javascript
// ✅ Condition-based (recommended)
await helpers.waitForNavigatio();  // Uses domcontentloaded
await helpers.waitForVisible("#element");

// ❌ Avoid hardcoded waits
await page.waitForTimeout(5000);
```

### Screenshot on Failure
Automatic screenshots are captured and attached to reports:
- Location: `reports/screenshots/FAILED_<scenario>_<timestamp>.png`
- Embedded in HTML report for quick debugging

---

## 🤝 Contributing
1. Follow the POM pattern – **no assertions in page classes**
2. Add utility methods to `helpers.js` instead of step definitions
3. Keep step definitions thin – delegate logic to pages and helpers
4. Always tag new scenarios appropriately
5. Use `testDataLoader` for loading test data from JSON files
6. Store sensitive data in `.env` file (never in code)

---

## ✅ Best Practices

### DO ✅
- Load test data via `testDataLoader.loadTestData()`
- Use environment variables for credentials (via `.env`)
- Implement Page Object Model with clear separation
- Use condition-based waits (`waitForVisible`, `waitForNavigation`)
- Add comprehensive assertions in step definitions
- Generate unique test data for parallel execution

### DON'T ❌
- Hardcode credentials in code
- Put assertions inside page objects
- Use `await page.waitForTimeout()` for long waits
- Share state between tests
- Ignore `.env` file errors
- Commit `.env` file to version control

---

## 📚 Resources

- [Playwright Docs](https://playwright.dev)
- [Cucumber.js Docs](https://cucumber.io/docs/cucumber/)
- [Page Object Model Pattern](https://www.selenium.dev/documentation/test_practices/encouraged/page_object_models/)
- [BDD Best Practices](https://cucumber.io/docs/bdd/)
=======
# Ecom_test
>>>>>>> 831db148c804cdf647a868047c8b31ea7245cca5
