// utils/parallelExecutionHelper.js
// Utility functions to support parallel test execution
// Ensures proper test isolation and resource management

const path = require("path");
const fs = require("fs");

class ParallelExecutionHelper {
  /**
   * Get unique worker-specific directories to prevent conflicts
   * between parallel test runs
   */
  static getWorkerSpecificDir(baseDir, workerIndex = 0) {
    if (!workerIndex) {
      workerIndex = process.env.CUCUMBER_WORKER_ID || 0;
    }
    const workerDir = path.join(baseDir, `worker_${workerIndex}`);
    this._ensureDir(workerDir);
    return workerDir;
  }

  /**
   * Get worker-specific screenshots directory
   */
  static getWorkerScreenshotsDir(workerIndex = 0) {
    return this.getWorkerSpecificDir("reports/screenshots", workerIndex);
  }

  /**
   * Get worker-specific videos directory
   */
  static getWorkerVideosDir(workerIndex = 0) {
    return this.getWorkerSpecificDir("reports/videos", workerIndex);
  }

  /**
   * Generate unique test run ID for parallel execution
   * Prevents data collisions between parallel workers
   */
  static getUniqueTestID(prefix = "test") {
    const workerID = process.env.CUCUMBER_WORKER_ID || 0;
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `${prefix}_worker${workerID}_${timestamp}_${random}`;
  }

  /**
   * Ensure directory exists
   * @private
   */
  static _ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Lock a resource for exclusive access during parallel execution
   * Useful for shared test data or resources
   */
  static async acquireLock(resourceName, timeoutMs = 10000) {
    const lockFile = path.join("temp", `${resourceName}.lock`);
    this._ensureDir(path.dirname(lockFile));

    const startTime = Date.now();
    while (fs.existsSync(lockFile)) {
      if (Date.now() - startTime > timeoutMs) {
        throw new Error(`Lock timeout for resource: ${resourceName}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    // Create lock file
    fs.writeFileSync(lockFile, process.env.CUCUMBER_WORKER_ID || "0");
  }

  /**
   * Release a lock
   */
  static releaseLock(resourceName) {
    const lockFile = path.join("temp", `${resourceName}.lock`);
    if (fs.existsSync(lockFile)) {
      fs.unlinkSync(lockFile);
    }
  }

  /**
   * Get worker count from environment or default
   */
  static getWorkerCount() {
    return parseInt(process.env.CUCUMBER_PARALLEL_WORKERS, 10) || 4;
  }

  /**
   * Check if running in parallel mode
   */
  static isParallelMode() {
    return process.env.CUCUMBER_WORKER_ID !== undefined;
  }

  /**
   * Log message with worker ID
   */
  static log(message) {
    const workerID = process.env.CUCUMBER_WORKER_ID || "main";
    console.log(`[Worker ${workerID}] ${message}`);
  }
}

module.exports = ParallelExecutionHelper;
