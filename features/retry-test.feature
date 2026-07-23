Feature: Retry mechanism for flaky scenarios

@flaky
Scenario: Test retry mechanism for flaky scenarios
  Given User launches the application
  When User clicks on Signup/Login link
  Then User should be on the login page
