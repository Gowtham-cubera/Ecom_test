// pages/LoginPage.js
// Page Object Model – Login / Signup landing page

class LoginPage {
  constructor(page) {
    this.page = page;

    // ── Locators ──────────────────────────────────────────────────────────

    // Page heading
    this.loginHeading         = page.locator("h2:has-text('Login to your account')");
    this.newUserSignupHeading = page.locator("h2:has-text('New User Signup!')");

    // Signup section
    this.signupNameInput      = page.locator("input[data-qa='signup-name']");
    this.signupEmailInput     = page.locator("input[data-qa='signup-email']");
    this.signupButton         = page.locator("button[data-qa='signup-button']");

    // Login section
    this.loginEmailInput      = page.locator("input[data-qa='login-email']");
    this.loginPasswordInput   = page.locator("input[data-qa='login-password']");
    this.loginButton          = page.locator("button[data-qa='login-button']");
    this.loginErrorMessage    = page.locator("p:has-text('Your email or password is incorrect!')");
  }

  // ── Actions ────────────────────────────────────────────────────────────

  /** Enter name in the signup name field */
  async enterSignupName(name) {
    await this.signupNameInput.fill(name);
  }

  /** Enter email in the signup email field */
  async enterSignupEmail(email) {
    await this.signupEmailInput.fill(email);
  }

  /** Click the Signup button (navigates to account-info form) */
  async clickSignup() {
    await this.signupButton.click();
  }

  /** Enter email in the login email field */
  async enterLoginEmail(email) {
    await this.loginEmailInput.fill(email);
  }

  /** Enter password in the login password field */
  async enterLoginPassword(password) {
    await this.loginPasswordInput.fill(password);
  }

  /** Click the Login button */
  async clickLogin() {
    await this.loginButton.click();
  }

  /** Check if the login page heading is visible */
  async isLoginPageVisible() {
    return await this.loginHeading.isVisible();
  }

  /** Check if signup section heading is visible */
  async isSignupSectionVisible() {
    return await this.newUserSignupHeading.isVisible();
  }
}

module.exports = LoginPage;
