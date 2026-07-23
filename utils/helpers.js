// utils/helpers.js
// Centralised utility methods used across the entire framework

const { expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const config = require("../config/config");

class Helpers {
  constructor(page) {
    this.page = page;
  }

  // ─────────────────────────────────────────────
  //  WAIT METHODS
  // ─────────────────────────────────────────────

  /** Wait for a selector to be visible */
  async waitForVisible(selector, timeout = config.timeout) {
    await this.page.waitForSelector(selector, { state: "visible", timeout });
  }

  /** Wait for a selector to be hidden */
  async waitForHidden(selector, timeout = config.timeout) {
    await this.page.waitForSelector(selector, { state: "hidden", timeout });
  }

  /** Wait for navigation to complete */
  async waitForNavigation() {
    await this.page.waitForLoadState("domcontentloaded");
  }

  /** Wait for a specific URL pattern */
  async waitForUrl(urlPattern, timeout = config.timeout) {
    await this.page.waitForURL(urlPattern, { timeout });
  }

  /** Custom explicit wait (milliseconds) */
  async wait(ms) {
    await this.page.waitForTimeout(ms);
  }

  /** Wait for an element and return it */
  async waitForElement(selector, timeout = config.timeout) {
    await this.page.waitForSelector(selector, { state: "visible", timeout });
    return this.page.locator(selector);
  }

  // ─────────────────────────────────────────────
  //  SCREENSHOT METHODS
  // ─────────────────────────────────────────────

  /** Take a full-page screenshot and save to the screenshots directory */
  async takeScreenshot(name) {
    const screenshotsDir = config.screenshotsDir;
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `${name}_${timestamp}.png`;
    const filePath = path.join(screenshotsDir, fileName);
    await this.page.screenshot({ path: filePath, fullPage: true });
    console.log(`📸 Screenshot saved: ${filePath}`);
    return filePath;
  }

  /** Take a screenshot on test failure */
  async takeScreenshotOnFailure(scenarioName) {
    if (config.screenshotOnFailure) {
      const safeName = scenarioName.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_]/g, "");
      return await this.takeScreenshot(`FAILED_${safeName}`);
    }
  }

  /** Take a screenshot of a specific element */
  async takeElementScreenshot(selector, name) {
    const element = this.page.locator(selector);
    const screenshotsDir = config.screenshotsDir;
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }
    const filePath = path.join(screenshotsDir, `${name}.png`);
    await element.screenshot({ path: filePath });
    return filePath;
  }

  // ─────────────────────────────────────────────
  //  RANDOM DATA GENERATION
  // ─────────────────────────────────────────────

  /** Generate a unique email address for signup */
  generateRandomEmail(prefix = "testuser") {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 9000) + 1000;
    return `${prefix}_${timestamp}_${random}@mailtest.com`;
  }

  /** Generate a random username */
  generateRandomName() {
    const names = ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry"];
    const surnames = ["Smith", "Jones", "Brown", "Wilson", "Taylor", "Davies", "Evans"];
    const name = names[Math.floor(Math.random() * names.length)];
    const surname = surnames[Math.floor(Math.random() * surnames.length)];
    return `${name} ${surname}`;
  }

  /** Generate a random phone number */
  generateRandomPhone() {
    return `9${Math.floor(Math.random() * 900000000) + 100000000}`;
  }

  /** Generate a random string of specified length */
  generateRandomString(length = 8) {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  }

  // ─────────────────────────────────────────────
  //  COMMON ASSERTIONS
  // ─────────────────────────────────────────────

  /** Assert that a selector is visible on the page */
  async assertVisible(selector, message = "") {
    const locator = this.page.locator(selector);
    await expect(locator, message || `Expected [${selector}] to be visible`).toBeVisible();
  }

  /** Assert that text is present anywhere on the page */
  async assertTextPresent(text) {
    await expect(this.page.getByText(text, { exact: false })).toBeVisible();
  }

  /** Assert the page URL contains a specific string */
  async assertUrlContains(urlPart) {
    expect(this.page.url()).toContain(urlPart);
  }

  /** Assert that an element contains specific text */
  async assertElementText(selector, expectedText) {
    const locator = this.page.locator(selector);
    await expect(locator).toContainText(expectedText);
  }

  /** Assert element is hidden / not present */
  async assertHidden(selector) {
    const locator = this.page.locator(selector);
    await expect(locator).toBeHidden();
  }

  /** Assert that an input field has a specific value */
  async assertInputValue(selector, expectedValue) {
    const locator = this.page.locator(selector);
    await expect(locator).toHaveValue(expectedValue);
  }

  // ─────────────────────────────────────────────
  //  DROPDOWN HANDLING
  // ─────────────────────────────────────────────

  /** Select an option from a native <select> by visible text */
  async selectDropdownByText(selector, text) {
    await this.page.selectOption(selector, { label: text });
  }

  /** Select an option from a native <select> by value attribute */
  async selectDropdownByValue(selector, value) {
    await this.page.selectOption(selector, { value });
  }

  /** Select an option from a native <select> by index (0-based) */
  async selectDropdownByIndex(selector, index) {
    await this.page.selectOption(selector, { index });
  }

  /** Get the currently selected option text from a <select> */
  async getSelectedDropdownText(selector) {
    return await this.page.$eval(selector, (el) => el.options[el.selectedIndex].text);
  }

  // ─────────────────────────────────────────────
  //  GENERAL HELPERS
  // ─────────────────────────────────────────────

  /** Scroll element into view */
  async scrollIntoView(selector) {
    await this.page.locator(selector).scrollIntoViewIfNeeded();
  }

  /** Clear a field and type new text */
  async clearAndType(selector, text) {
    await this.page.locator(selector).clear();
    await this.page.locator(selector).fill(text);
  }

  /** Click element with retry */
  async clickWithRetry(selector, retries = 3) {
    for (let i = 0; i < retries; i++) {
      try {
        await this.page.locator(selector).click({ timeout: 5000 });
        return;
      } catch (e) {
        if (i === retries - 1) throw e;
        await this.wait(500);
      }
    }
  }

  /** Check if an element exists (without throwing) */
  async elementExists(selector) {
    try {
      await this.page.waitForSelector(selector, { state: "visible", timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }

  // ─────────────────────────────────────────────
  //  AD & POPUP HANDLERS
  // ─────────────────────────────────────────────

  /** Close any advertising popups that may appear on the page */
  async closeAdPopups() {
    try {
      // Check if page is still valid
      if (!this.page || this.page.isClosed?.()) {
        return false;
      }

      // Wait a moment for popups to appear
      await this.wait(300);

      // Try multiple approaches to close the popup
      const closeSelectors = [
        // Text-based selectors
        "button:has-text('Close')",
        "button:has-text('close')",
        "[role='button']:has-text('Close')",
        
        // Google Vignette specific - look for close button position
        "div[role='dialog'] button:first-of-type",
        "div[role='complementary'] ~ button",
        
        // SVG close buttons
        "svg[role='button']",
        "button svg",
        
        // Generic modal close buttons
        ".modal-backdrop ~ .close",
        ".modal .btn-close",
        ".modal .close",
        "[aria-label*='Close']",
        "[aria-label*='close']",
        "[data-close]",
        
        // Overlay/modal close
        ".overlay-close",
        ".popup-close",
        "[onclick*='close']",
      ];

      for (const selector of closeSelectors) {
        try {
          if (this.page.isClosed?.()) break;
          
          const buttons = this.page.locator(selector);
          const count = await buttons.count().catch(() => 0);
          
          if (count > 0) {
            const button = buttons.first();
            const isVisible = await button.isVisible({ timeout: 800 }).catch(() => false);
            
            if (isVisible) {
              console.log(`📍 Closing ad popup with: ${selector}`);
              await button.click({ timeout: 3000 }).catch(() => {});
              await this.wait(800);  // Wait for popup animation
              return true;
            }
          }
        } catch (e) {
          // Continue to next selector
        }
      }

      // Last resort: try to press Escape key to close modal
      try {
        if (!this.page.isClosed?.()) {
          await this.page.keyboard.press("Escape").catch(() => {});
        }
      } catch (e) {
        // Ignore
      }
      
    } catch (e) {
      // Silently ignore any errors
    }
    return false;
  }
}

module.exports = Helpers;
