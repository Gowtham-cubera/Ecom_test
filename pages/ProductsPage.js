// pages/ProductsPage.js
// Page Object Model – Products Listing and Product Detail pages

const Helpers = require("../utils/helpers");

class ProductsPage {
  constructor(page) {
    this.page = page;

    // ── Products List Page Locators ───────────────────────────────────────
    this.productsHeading       = page.locator("h2.title.text-center");
    this.allProductsSection    = page.locator(".features_items");

    // View Product button for first product
    this.firstViewProductLink  = page.locator(".choose a").first();

    // ── Product Detail Page Locators ─────────────────────────────────────
    this.productName           = page.locator(".product-information h2");
    this.productPrice          = page.locator(".product-information span span");
    this.productAvailability   = page.locator(".product-information p:has-text('Availability')");
    this.productCategory       = page.locator(".product-information p:has-text('Category')");
    this.addToCartButton       = page.locator("button:has-text('Add to cart')");

    // ── Cart Modal Locators ───────────────────────────────────────────────
    this.cartModalTitle        = page.locator("#cartModal .modal-title");
    this.cartSuccessMessage    = page.locator("#cartModal p:has-text('Your product has been added to cart')");
    this.continueShoppingBtn   = page.locator("button:has-text('Continue Shopping')");
    this.viewCartBtn           = page.locator("a:has-text('View Cart')").first();

    // ── Cart Page Locators ────────────────────────────────────────────────
    this.cartProductRow        = page.locator("#cart_info_table tbody tr");
    this.cartProductName       = page.locator("#cart_info_table tbody tr td.cart_description h4 a");

    // ── Checkout Page Locators ────────────────────────────────────────────
    // Try to find Proceed button by text, fallback to href
    this.proceedToCheckoutBtn  = page.locator("a:has-text('Proceed'), a[href='/checkout']").first();
    this.placeOrderBtn         = page.locator("a:has-text('Place Order'), a[href*='payment']").first();

    // ── Payment Page Locators ─────────────────────────────────────────────
    this.nameOnCardInput       = page.locator("input[placeholder*='Name on Card'], input[data-qa='name-on-card'], [name='name_on_card']").first();
    this.cardNumberInput       = page.locator("input[placeholder*='Card Number'], input[data-qa='card-number'], [name='card_number']").first();
    this.cvcInput              = page.locator("input[placeholder*='CVC'], input[data-qa='cvc'], [name='cvc']").first();
    this.expiryMonthInput      = page.locator("input[placeholder*='MM'], input[data-qa='expiry-month'], [name='expiry_month']").first();
    this.expiryYearInput       = page.locator("input[placeholder*='YYYY'], input[data-qa='expiry-year'], [name='expiry_year']").first();
    this.payAndConfirmBtn      = page.locator("button:has-text('Pay'), button:has-text('Confirm'), button[data-qa='pay-button']").first();

    // ── Order Success Locators ────────────────────────────────────────────
    this.orderPlacedMessage    = page.locator('[data-qa="order-placed"]');
  }

  // ── Actions ────────────────────────────────────────────────────────────

  /** Click View Product for the first product in the listing */
  async clickViewFirstProduct() {
    try {
      // Wait for the view product links to be visible
      await this.page.waitForSelector(".choose a", { state: "visible", timeout: 5000 });
      
      // Extra wait to ensure page is fully interactive
      await this.page.waitForTimeout(1000);
      
      // Get the first view product link
      const firstLink = this.page.locator(".choose a").first();
      
      // Scroll into view if needed
      await firstLink.scrollIntoViewIfNeeded();
      
      // Click with retry to handle any transient overlays
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          await firstLink.click({ timeout: 5000 });
          return;
        } catch (e) {
          if (attempt < 2) {
            // Try again after waiting
            await this.page.waitForTimeout(500);
          } else {
            throw e;
          }
        }
      }
    } catch (e) {
      throw new Error(`Failed to click View Product: ${e.message}`);
    }
  }

  /** Click View Product for a product at a specific index (0-based) */
  async clickViewProduct(index = 0) {
    const viewLinks = this.page.locator(".choose a");
    await viewLinks.nth(index).click();
  }

  /** Get product name text from detail page */
  async getProductName() {
    return await this.productName.innerText();
  }

  /** Get product price text from detail page */
  async getProductPrice() {
    return await this.productPrice.first().innerText();
  }

  /** Get availability text from detail page */
  async getProductAvailability() {
    return await this.productAvailability.innerText();
  }

  /** Get category text from detail page */
  async getProductCategory() {
    return await this.productCategory.innerText();
  }

  /** Click the Add to Cart button */
  async clickAddToCart() {
    await this.addToCartButton.click();
  }

  /** Check if the cart success modal is visible */
  async isCartModalVisible() {
    return await this.cartSuccessMessage.isVisible();
  }

  /** Check if Continue Shopping button is visible in modal */
  async isContinueShoppingVisible() {
    return await this.continueShoppingBtn.isVisible();
  }

  /** Check if View Cart button is visible in modal */
  async isViewCartVisible() {
    return await this.viewCartBtn.isVisible();
  }

  /** Click Continue Shopping in the modal */
  async clickContinueShopping() {
    await this.continueShoppingBtn.click();
  }

  /** Click View Cart in the modal */
  async clickViewCart() {
    await this.viewCartBtn.click();
  }

  /** Get number of products in cart table */
  async getCartItemCount() {
    return await this.cartProductRow.count();
  }

  /** Get the name of the first product in the cart */
  async getFirstCartProductName() {
    return await this.cartProductName.first().innerText();
  }

  /** Check if product detail page is still displayed (product name visible) */
  async isOnProductDetailPage() {
    return await this.productName.isVisible();
  }

  // ── Checkout Actions ──────────────────────────────────────────────────

  /** Click Proceed to Checkout button */
  async clickProceedToCheckout() {
    try {
      // First, close any popups
      await this.page.evaluate(() => {
        const modals = document.querySelectorAll('.modal:not(.hide)');
        modals.forEach(m => m.click());
      });
      
      // Wait a moment for any modal to close
      await this.page.waitForTimeout(500);
      
      // Try clicking the proceed button with a longer timeout
      const proceedBtn = this.page.locator("a:has-text('Proceed'), a[href='/checkout']").first();
      await proceedBtn.waitFor({ state: "visible", timeout: 5000 });
      await proceedBtn.click({ timeout: 5000 });
    } catch (e) {
      throw new Error(`Failed to click Proceed to Checkout button: ${e.message}`);
    }
  }

  /** Click Place Order button */
  async clickPlaceOrder() {
    try {
      // Try multiple selectors for the Place Order button
      let placeOrderBtn = null;
      
      // Try: link with "place order" text
      placeOrderBtn = this.page.locator("a:has-text('Place Order')").first();
      let isVisible = await placeOrderBtn.isVisible().catch(() => false);
      
      if (!isVisible) {
        // Try: button with "place order" text
        placeOrderBtn = this.page.locator("button:has-text('Place Order')").first();
        isVisible = await placeOrderBtn.isVisible().catch(() => false);
      }
      
      if (!isVisible) {
        // Try: link with href containing payment
        placeOrderBtn = this.page.locator("a[href*='payment']").first();
        isVisible = await placeOrderBtn.isVisible().catch(() => false);
      }
      
      if (!isVisible) {
        throw new Error("Place Order button not found");
      }
      
      await placeOrderBtn.click({ timeout: 5000 });
    } catch (e) {
      throw new Error(`Failed to click Place Order button: ${e.message}`);
    }
  }

  // ── Payment Actions ───────────────────────────────────────────────────

  /** Enter card holder name */
  async enterCardName(name) {
    await this.nameOnCardInput.fill(name);
  }

  /** Enter card number */
  async enterCardNumber(cardNumber) {
    await this.cardNumberInput.fill(cardNumber);
  }

  /** Enter CVC */
  async enterCVC(cvc) {
    await this.cvcInput.fill(cvc);
  }

  /** Enter expiry month (MM format) */
  async enterExpiryMonth(month) {
    await this.expiryMonthInput.fill(month);
  }

  /** Enter expiry year (YYYY format) */
  async enterExpiryYear(year) {
    await this.expiryYearInput.fill(year);
  }

  /** Click Pay and Confirm Order button */
  async clickPayAndConfirmOrder() {
    await this.payAndConfirmBtn.click();
  }

  /** Check if order placed success message is visible */
  async isOrderPlacedMessageVisible() {
    return await this.orderPlacedMessage.isVisible();
  }

  /** Get order placed message text */
  async getOrderPlacedMessage() {
    return await this.orderPlacedMessage.innerText();
  }
}

module.exports = ProductsPage;
