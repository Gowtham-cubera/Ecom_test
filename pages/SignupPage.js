// pages/SignupPage.js
// Page Object Model – Account Registration / Signup Form

class SignupPage {
  constructor(page) {
    this.page = page;

    // ── Locators ──────────────────────────────────────────────────────────

    // Form heading
    this.accountInfoHeading   = page.locator("h2.title.text-center b");
    this.entername = page.locator("input[data-qa = 'signup-name']");
    this.enteremail = page.locator("input[data-qa = 'signup-email']");
    this.signupButton = page.locator("button[data-qa = 'signup-button']");

    // Title (gender)
    this.titleMr              = page.locator("#id_gender1");
    this.titleMrs             = page.locator("#id_gender2");

    // Account credentials
    this.nameInput            = page.locator("#name");
    this.emailInput           = page.locator("#email");
    this.passwordInput        = page.locator("#password");

    // Date of Birth
    this.dobDayDropdown       = page.locator("#days");
    this.dobMonthDropdown     = page.locator("#months");
    this.dobYearDropdown      = page.locator("#years");

    // Newsletters / offers checkboxes
    this.newsletterCheckbox   = page.locator("#newsletter");
    this.offersCheckbox       = page.locator("#optin");

    // Address info
    this.firstNameInput       = page.locator("#first_name");
    this.lastNameInput        = page.locator("#last_name");
    this.companyInput         = page.locator("#company");
    this.address1Input        = page.locator("#address1");
    this.address2Input        = page.locator("#address2");
    this.countryDropdown      = page.locator("#country");
    this.stateInput           = page.locator("#state");
    this.cityInput            = page.locator("#city");
    this.zipcodeInput         = page.locator("#zipcode");
    this.mobileNumberInput    = page.locator("#mobile_number");

    // Submit
    this.createAccountButton  = page.locator("button[data-qa='create-account']");

    // Success page
    this.accountCreatedText   = page.locator("h2[data-qa='account-created'] b");
    this.continueButton       = page.locator("a[data-qa='continue-button']");
  }

  // ── Actions ────────────────────────────────────────────────────────────


  /** Fill in name and email, then click Signup */
  async startSignup(name, email) {
    await this.entername.fill(name);
    await this.enteremail.fill(email);
    await this.signupButton.click();
  }

  
  /** Select title – 'Mr' or 'Mrs' */
  async selectTitle(title) {
    if (title === "Mr") {
      await this.titleMr.check();
    } else {
      await this.titleMrs.check();
    }
  }

  /** Fill in password */
  async enterPassword(password) {
    await this.passwordInput.fill(password);
  }

  /** Select date of birth */
  async selectDOB(day, month, year) {
    await this.dobDayDropdown.selectOption(day);
    await this.dobMonthDropdown.selectOption(month);
    await this.dobYearDropdown.selectOption(year);
  }

  /** Fill all address information */
  async fillAddressInfo({ firstName, lastName, company, address1, address2, country, state, city, zipcode, mobileNumber }) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    if (company) await this.companyInput.fill(company);
    await this.address1Input.fill(address1);
    if (address2) await this.address2Input.fill(address2);
    await this.countryDropdown.selectOption(country);
    await this.stateInput.fill(state);
    await this.cityInput.fill(city);
    await this.zipcodeInput.fill(zipcode);
    await this.mobileNumberInput.fill(mobileNumber);
  }

  /** Click the Create Account button */
  async clickCreateAccount() {
    await this.createAccountButton.click();
  }

  /** Click the Continue button on the success page */
  async clickContinue() {
    await this.continueButton.click();
  }

  /** Check if account created confirmation is visible */
  async isAccountCreatedVisible() {
    return await this.accountCreatedText.isVisible();
  }

  /** Get account created text */
  async getAccountCreatedText() {
    return await this.accountCreatedText.innerText();
  }
}

module.exports = SignupPage;
