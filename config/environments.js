// config/environments.js
// Environment-specific configurations for dev, staging, and production environments

const environments = {
  dev: {
    name: "Development",
    baseUrl: "https://automationexercise.com",
    apiUrl: "https://api-dev.automationexercise.com",
    timeout: 30000,
    slowMo: 50,
    headless: false,
    testDataPath: "test-data/dev",
    screenshot: {
      onFailure: true,
      baseline: "visual-baselines/dev"
    }
  },

  staging: {
    name: "Staging",
    baseUrl: "https://staging.automationexercise.com",
    apiUrl: "https://api-staging.automationexercise.com",
    timeout: 45000,
    slowMo: 100,
    headless: true,
    testDataPath: "test-data/staging",
    screenshot: {
      onFailure: true,
      baseline: "visual-baselines/staging"
    }
  },

  prod: {
    name: "Production",
    baseUrl: "https://automationexercise.com",
    apiUrl: "https://api.automationexercise.com",
    timeout: 60000,
    slowMo: 0,
    headless: true,
    testDataPath: "test-data/prod",
    screenshot: {
      onFailure: true,
      baseline: "visual-baselines/prod"
    }
  }
};

module.exports = environments;
