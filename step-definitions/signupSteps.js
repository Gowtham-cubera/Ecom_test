// step-definitions/signupSteps.js
// Step definitions for the Signup feature

const { Given, When, Then } = require("@cucumber/cucumber");
const { expect } = require("@playwright/test");

const HomePage       = require("../pages/HomePage");
const LoginPage      = require("../pages/LoginPage");
const SignupPage     = require("../pages/SignupPage");
const Helpers        = require("../utils/helpers");
const testDataLoader = require("../utils/testDataLoader");

// ─── World setup helpers ────────────────────────────────────────────────────
// Access page via `this.page` (set in hooks.js)

// ─────────────────────────────────────────────────────────────────────────────
//  GIVEN
// ─────────────────────────────────────────────────────────────────────────────

Given("User launches the application", async function () {
  this.homePage   = new HomePage(this.page);
  this.loginPage  = new LoginPage(this.page);
  this.signupPage = new SignupPage(this.page);
  this.helpers    = new Helpers(this.page);

  await this.homePage.navigate();
  await this.helpers.closeAdPopups();
  await this.helpers.waitForNavigation();

  // Verify homepage loaded
  await this.helpers.assertUrlContains("automationexercise.com");
  console.log("✅ Application launched successfully");
});

// ─────────────────────────────────────────────────────────────────────────────
//  WHEN
// ─────────────────────────────────────────────────────────────────────────────

When("User clicks on SignupLogin link", async function () {
  await this.homePage.clickSignupLogin();
  await this.helpers.closeAdPopups();
  await this.helpers.waitForNavigation();
  console.log("✅ Clicked on Signup/Login link");
});

When("User enters signup name and email", async function () {
  // Generate a unique email for each run
  this.signupEmail = this.helpers.generateRandomEmail("playwright");
  this.signupName  = "Playwright User";

  // Store for later use (e.g., login after signup)
  this.testContext = { email: this.signupEmail, name: this.signupName };

  await this.loginPage.enterSignupName(this.signupName);
  await this.loginPage.enterSignupEmail(this.signupEmail);

  console.log(`✅ Signup name: ${this.signupName}, email: ${this.signupEmail}`);
});

When("User clicks on Signup button", async function () {
  await this.loginPage.clickSignup();
  await this.helpers.closeAdPopups();
  await this.helpers.waitForNavigation();
  console.log("✅ Clicked Signup button");
});

When("User fills all required details", async function () {
  // Load signup test data from JSON file
  const data = testDataLoader.loadTestData("signupData");

  // Title
  await this.signupPage.selectTitle(data.title);

  // Password
  await this.signupPage.enterPassword(data.password);

  // Date of Birth
  await this.signupPage.selectDOB(data.dob.day, data.dob.month, data.dob.year);

  // Address information
  await this.signupPage.fillAddressInfo({
    firstName:    data.firstName,
    lastName:     data.lastName,
    company:      data.company,
    address1:     data.address1,
    address2:     data.address2,
    country:      data.country,
    state:        data.state,
    city:         data.city,
    zipcode:      data.zipcode,
    mobileNumber: data.mobileNumber
  });

  console.log(" All required signup details filled");
});

When("User clicks on Create Account button", async function () {
  await this.signupPage.clickCreateAccount();
  await this.helpers.closeAdPopups();
  await this.helpers.waitForNavigation();
  console.log("✅ Clicked Create Account button");
});

When("User clicks on Continue button", async function () {
  await this.signupPage.clickContinue();
  await this.helpers.closeAdPopups();
  await this.helpers.waitForNavigation();
  console.log("✅ Clicked Continue button");
});

// ─────────────────────────────────────────────────────────────────────────────
//  THEN
// ─────────────────────────────────────────────────────────────────────────────

Then("User should navigate to login page", async function () {
  const isVisible = await this.loginPage.isLoginPageVisible();
  expect(isVisible).toBeTruthy();

  await this.helpers.assertUrlContains("/login");
  console.log("✅ Verified: User is on the Login page");
});

Then("User should see signup form", async function () {
  await this.helpers.assertVisible("#name", "Signup form should be visible");
  await this.helpers.assertVisible("#password", "Password field should be visible");
  console.log("✅ Verified: Signup form is displayed");
});

Then("Account should be created successfully", async function () {
  // Close any remaining ad popups
  await this.helpers.closeAdPopups();
  
  // Wait for the account created message to be visible
  await this.helpers.waitForVisible("h2[data-qa='account-created']", "Account created message should be visible");
  
  const isCreated = await this.signupPage.isAccountCreatedVisible();
  expect(isCreated).toBeTruthy();

  const confirmationText = await this.signupPage.getAccountCreatedText();
  expect(confirmationText.trim().toUpperCase()).toContain("ACCOUNT CREATED");
  console.log(`✅ Verified: Account created message – "${confirmationText}"`);
});

Then("User should navigate to Home page", async function () {
  await this.helpers.assertUrlContains("automationexercise.com");
  console.log("✅ Verified: User is on the Home page");
});

Then("User should be logged in after signup", async function () {
  // Close any remaining ad popups
  await this.helpers.closeAdPopups();
  
  this.homePage = new HomePage(this.page);
  
  // Wait for the logged in indicator to be visible
  await this.helpers.waitForVisible("li:has-text('Logged in as')", "Logged in indicator should be visible");
  
  const isLoggedIn = await this.homePage.isLoggedIn();
  expect(isLoggedIn).toBeTruthy();

  const username = await this.homePage.getLoggedInUsername();
  expect(username).toBeTruthy();
  console.log(`✅ Verified: User logged in as "${username}"`);
});
