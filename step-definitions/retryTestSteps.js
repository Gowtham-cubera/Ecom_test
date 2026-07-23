// step-definitions/retryTestSteps.js
const { Then } = require("@cucumber/cucumber");
const { expect } = require("@playwright/test");

Then("User should be on the login page", async function () {
  // Wait for login page elements to be visible
  await this.page.waitForSelector("[data-qa='login-form']", { timeout: 10000 });
  
  // Verify login form is displayed
  const loginForm = await this.page.$("[data-qa='login-form']");
  expect(loginForm).toBeTruthy();
  
  console.log("✅ Login page verified");
});
