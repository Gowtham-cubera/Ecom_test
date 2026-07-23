// step-definitions/loginSteps.js
// Step definitions for the Login feature

const { Given, When, Then } = require("@cucumber/cucumber");
const { expect } = require("@playwright/test");

const HomePage       = require("../pages/HomePage");
const LoginPage      = require("../pages/LoginPage");
const Helpers        = require("../utils/helpers");
const testDataLoader = require("../utils/testDataLoader");

// ─────────────────────────────────────────────────────────────────────────────
//  Note: "User launches the application" and "User clicks on SignupLogin link"
//  are defined in signupSteps.js and shared across all feature files.
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
//  GIVEN
// ─────────────────────────────────────────────────────────────────────────────

// Reuses Given("User launches the application") from signupSteps.js

// ─────────────────────────────────────────────────────────────────────────────
//  WHEN
// ─────────────────────────────────────────────────────────────────────────────

When("User enters valid email and password", async function () {
  // Ensure page objects are initialised (in case login is run standalone)
  if (!this.loginPage) {
    this.loginPage = new LoginPage(this.page);
    this.helpers   = new Helpers(this.page);
  }

  // Load login test data from JSON file
  const { email, password } = testDataLoader.loadTestData("loginData");

  await this.loginPage.enterLoginEmail(email);
  await this.loginPage.enterLoginPassword(password);

  console.log(`✅ Entered login credentials – email: ${email}`);
});

When("User clicks on Login button", async function () {
  await this.loginPage.clickLogin();
  await this.helpers.closeAdPopups();
  await this.helpers.waitForNavigation();
  console.log("✅ Clicked Login button");
});

// ─────────────────────────────────────────────────────────────────────────────
//  THEN
// ─────────────────────────────────────────────────────────────────────────────

Then("User should be logged in successfully", async function () {
  if (!this.loginPage) this.loginPage = new LoginPage(this.page);
  if (!this.homePage) this.homePage = new HomePage(this.page);

  // Check for login error message first
  const errorElement = this.loginPage.loginErrorMessage;
  const isErrorVisible = await errorElement.isVisible().catch(() => false);
  
  if (isErrorVisible) {
    const errorMsg = await errorElement.innerText();
    throw new Error(`Login failed: ${errorMsg}`);
  }

  // Wait a bit more for the page to fully load after login
  await this.helpers.wait(1000);

  const isLoggedIn = await this.homePage.isLoggedIn();
  expect(isLoggedIn).toBeTruthy();
  console.log("✅ Verified: User is logged in");
});

Then("Username should be visible on the page", async function () {
  if (!this.homePage) this.homePage = new HomePage(this.page);

  const username = await this.homePage.getLoggedInUsername();
  expect(username).toBeTruthy();
  expect(username.trim().length).toBeGreaterThan(0);
  console.log(`✅ Verified: Username visible – "${username}"`);
});

Then("Logout button should be displayed", async function () {
  if (!this.homePage) this.homePage = new HomePage(this.page);

  const isLogoutVisible = await this.homePage.isLogoutVisible();
  expect(isLogoutVisible).toBeTruthy();
  console.log("✅ Verified: Logout button is displayed");
});

Then("User should be on the Home page after login to the website", async function () {
  await this.helpers.assertUrlContains("automationexercise.com");
  console.log("✅ Verified: User is on the Home page after login");
});
