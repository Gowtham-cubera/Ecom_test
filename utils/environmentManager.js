// utils/environmentManager.js
// Manages environment switching and environment-specific configurations

const environments = require("../config/environments");
const fs = require("fs");
const path = require("path");

class EnvironmentManager {
  static currentEnvironment = process.env.ENVIRONMENT || "dev";

  /**
   * Get current environment configuration
   * @returns {Object} Environment configuration
   */
  static getEnvironmentConfig() {
    const config = environments[this.currentEnvironment];
    if (!config) {
      throw new Error(
        `Invalid environment: ${this.currentEnvironment}. Valid options: ${Object.keys(environments).join(", ")}`
      );
    }
    return config;
  }

  /**
   * Set active environment
   * @param {string} envName - Environment name (dev|staging|prod)
   */
  static setEnvironment(envName) {
    if (!environments[envName]) {
      throw new Error(
        `Invalid environment: ${envName}. Valid options: ${Object.keys(environments).join(", ")}`
      );
    }
    this.currentEnvironment = envName;
    process.env.ENVIRONMENT = envName;
    console.log(`✅ Environment switched to: ${environments[envName].name}`);
  }

  /**
   * Get base URL for current environment
   * @returns {string} Base URL
   */
  static getBaseUrl() {
    return this.getEnvironmentConfig().baseUrl;
  }

  /**
   * Get API URL for current environment
   * @returns {string} API URL
   */
  static getApiUrl() {
    return this.getEnvironmentConfig().apiUrl;
  }

  /**
   * Get test data path for current environment
   * @returns {string} Test data path
   */
  static getTestDataPath() {
    return this.getEnvironmentConfig().testDataPath;
  }

  /**
   * Get baseline screenshot path for current environment
   * @returns {string} Baseline path
   */
  static getBaselinePath() {
    return this.getEnvironmentConfig().screenshot.baseline;
  }

  /**
   * Get timeout for current environment
   * @returns {number} Timeout in milliseconds
   */
  static getTimeout() {
    return this.getEnvironmentConfig().timeout;
  }

  /**
   * Check if running in headless mode
   * @returns {boolean}
   */
  static isHeadless() {
    return this.getEnvironmentConfig().headless;
  }

  /**
   * Get all available environments
   * @returns {Array<string>} List of environment names
   */
  static getAvailableEnvironments() {
    return Object.keys(environments);
  }

  /**
   * Print environment info
   */
  static printEnvironmentInfo() {
    const config = this.getEnvironmentConfig();
    console.log("\n┌──── ENVIRONMENT INFO ────────────────────┐");
    console.log(`│ Environment: ${config.name.padEnd(35)} │`);
    console.log(`│ Base URL: ${config.baseUrl.padEnd(31)} │`);
    console.log(`│ Headless: ${(config.headless ? "Yes" : "No").padEnd(31)} │`);
    console.log(`│ Timeout: ${config.timeout}ms`.padEnd(41) + "│");
    console.log("└───────────────────────────────────────────┘\n");
  }
}

module.exports = EnvironmentManager;
