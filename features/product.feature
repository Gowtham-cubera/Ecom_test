# features/product.feature

@product
Feature: Product Validation

  Scenario: Add product to cart and verify cart
    Given User launches the application
    When User clicks on SignupLogin link
    And User enters valid email and password
    And User clicks on Login button
    Then User should be logged in successfully

    When User clicks on Products menu
    And User clicks on View Product
    Then User should see product details

    When User clicks on Add to Cart button
    Then Product added popup should be displayed
    And Popup should have Continue Shopping button
    And Popup should have View Cart button

    When User clicks on Continue Shopping
    Then User should remain on product page

    When User clicks on Cart button
    Then Product should be added successfully in cart

    When User clicks on proceed to checkout
    Then user should be navigated to checkout page
    Then user cicks on place order button
    Then user should be navigated to payment page
    Then enter the Name on Card, Card Number, CVC, Expiration month and year
    Then click on Pay and Confirm Order button
    Then user should see order placed successfully message

