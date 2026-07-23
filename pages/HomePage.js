// pages/HomePage.js
// Page Object Model – Home Page locators and actions only

const config = require("../config/config");

class HomePage {
  constructor(page) {
    this.page = page;

    // ── Locators ──────────────────────────────────────────────────────────
    this.signupLoginLink     = page.locator("a[href='/login']");
    this.loggedInUsername    = page.locator("a:has-text('Logged in as') b");
    this.loggedInAsText      = page.locator("li:has-text('Logged in as')");
    this.logoutButton        = page.locator("a[href='/logout']");
    this.productsLink        = page.locator("a[href='/products']");
    this.cartLink            = page.locator("li a[href='/view_cart']").first();  // Target navbar cart link specifically
    this.homePageBanner      = page.locator("#slider");
    this.deleteAccountLink   = page.locator("a[href='/delete_account']");
  }

  // ── Actions ────────────────────────────────────────────────────────────

  /** Navigate to the base URL */
  async navigate() {
    await this.page.goto(config.baseUrl);
  }

  /** Click the Signup / Login link in the navbar */
  async clickSignupLogin() {
    await this.signupLoginLink.click();
  }

  /** Click the Products menu link */
  async clickProducts() {
    await this.productsLink.click();
  }

  /** Click the Cart link */
  async clickCart() {
    await this.cartLink.click();
  }

  /** Get the logged-in username text */
  async getLoggedInUsername() {
    return await this.loggedInUsername.innerText();
  }

  /** Check if user is logged in (Logged in as text visible) */
  async isLoggedIn() {
    return await this.loggedInAsText.isVisible();
  }

  /** Check if logout button is visible */
  async isLogoutVisible() {
    return await this.logoutButton.isVisible();
  }

  /** Click logout */
  async clickLogout() {
    await this.logoutButton.click();
  }
}

module.exports = HomePage;
