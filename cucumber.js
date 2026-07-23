const common = {
  require: [
    "hooks/hooks.js",
    "step-definitions/**/*.js"
  ],
  format: [
    "progress-bar",
    "json:reports/cucumber-report.json",
    "html:reports/cucumber-report.html"
  ],
  formatOptions: {
    snippetInterface: "async-await"
  },
  publishQuiet: true,
  timeout: 60000
};

module.exports = {
  default: {
    ...common,
    paths: ["features/**/*.feature"]
  },
  // ─── Parallel Execution Profile ──────────────────────────────────────────
  // Run tests in parallel: npm run test:parallel
  parallel: {
    ...common,
    paths: ["features/**/*.feature"],
    parallel: 4                       // Run with 4 parallel workers
  },
  // ─── Retry Failed Tests Profile ──────────────────────────────────────────
  // Retry failed scenarios: npm run test:retry
  retry: {
    ...common,
    paths: ["features/**/*.feature"],
    retry: 2,                         // Retry failed scenarios 2 times
    retryTagFilter: "@flaky"          // Only retry @flaky tagged scenarios
  },
  // ─── Parallel + Retry Profile ───────────────────────────────────────────
  // Combine parallel execution with automatic retry
  parallelRetry: {
    ...common,
    paths: ["features/**/*.feature"],
    parallel: 4,
    retry: 2,
    retryTagFilter: "@flaky"
  },
  signup: {
    ...common,
    paths: ["features/signup.feature"],
    tags: "@signup"
  },
  login: {
    ...common,
    paths: ["features/login.feature"],
    tags: "@login"
  },
  product: {
    ...common,
    paths: ["features/product.feature"],
    tags: "@product"
  }
};
