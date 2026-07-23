# features/signup.feature

@signup
Feature: User Signup

  Scenario: Successful user signup with all required details
    Given User launches the application
    When User clicks on SignupLogin link
    Then User should navigate to login page

    When User enters signup name and email
    And User clicks on Signup button
    Then User should see signup form

    When User fills all required details
    And User clicks on Create Account button
    Then Account should be created successfully

    When User clicks on Continue button
    Then User should navigate to Home page
    And User should be logged in after signup
