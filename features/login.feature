# features/login.feature

@login
Feature: User Login

  Scenario: Successful login with valid credentials
    Given User launches the application
    When User clicks on SignupLogin link
    And User enters valid email and password
    And User clicks on Login button
    Then User should be logged in successfully
    And Username should be visible on the page
    And Logout button should be displayed
    And User should be on the Home page after login to the website