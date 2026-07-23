// utils/testDataLoader.js
// Centralised test data loader - loads and caches all test data from JSON files

const fs = require("fs");
const path = require("path");

class TestDataLoader {
  constructor() {
    this.dataCache = {};
    this.testDataDir = path.join(__dirname, "../test-data");
  }

  /**
   * Load test data from JSON file
   * @param {string} fileName - Name of the JSON file (without .json extension)
   * @returns {object} Parsed test data with environment variables replaced
   */
  loadTestData(fileName) {
    // Return cached data if already loaded
    if (this.dataCache[fileName]) {
      return this.dataCache[fileName];
    }

    const filePath = path.join(this.testDataDir, `${fileName}.json`);

    // Verify file exists
    if (!fs.existsSync(filePath)) {
      throw new Error(`Test data file not found: ${filePath}`);
    }

    // Read and parse JSON file
    const rawData = JSON.parse(fs.readFileSync(filePath, "utf8"));

    // Replace environment variable placeholders
    const processedData = this._replaceEnvVars(rawData);

    // Cache the processed data
    this.dataCache[fileName] = processedData;

    console.log(`📦 Loaded test data: ${fileName}`);
    return processedData;
  }

  /**
   * Load multiple test data files at once
   * @param {array} fileNames - Array of file names to load
   * @returns {object} Object with keys as file names and values as loaded data
   */
  loadMultipleTestData(fileNames) {
    const result = {};
    fileNames.forEach((fileName) => {
      result[fileName] = this.loadTestData(fileName);
    });
    return result;
  }

  /**
   * Replace environment variable placeholders (${VAR_NAME}) with actual values
   * @private
   */
  _replaceEnvVars(obj) {
    if (typeof obj === "string") {
      // Replace ${VAR_NAME} with env variable value
      return obj.replace(/\$\{([^}]+)\}/g, (match, key) => {
        if (process.env[key]) {
          return process.env[key];
        }
        console.warn(`⚠️  Environment variable not found: ${key}`);
        return match;
      });
    }

    if (typeof obj === "object" && obj !== null && !Array.isArray(obj)) {
      // Recursively process nested objects
      return Object.keys(obj).reduce((acc, key) => {
        acc[key] = this._replaceEnvVars(obj[key]);
        return acc;
      }, {});
    }

    if (Array.isArray(obj)) {
      // Recursively process arrays
      return obj.map((item) => this._replaceEnvVars(item));
    }

    return obj;
  }

  /**
   * Clear cache (useful for testing or reloading data)
   */
  clearCache() {
    this.dataCache = {};
    console.log("🗑️  Test data cache cleared");
  }

  /**
   * Get all loaded test data keys
   */
  getCachedKeys() {
    return Object.keys(this.dataCache);
  }

  /**
   * Get a specific cached data entry
   */
  getCachedData(fileName) {
    return this.dataCache[fileName];
  }
}

// Export singleton instance
module.exports = new TestDataLoader();
