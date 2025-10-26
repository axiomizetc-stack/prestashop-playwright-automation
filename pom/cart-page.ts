import { Page, expect } from '@playwright/test';
import { HomePage } from './home-page';

export class CartPage extends HomePage {
  // Cart items and structure - using specific PrestaShop classes
  private cartItems = () => this.iframe.locator('li.cart-item');
  private cartOverview = () => this.iframe.locator('.cart-overview.js-cart');
  private cartContainer = () => this.iframe.locator('.card.cart-container');

  
  // Product information - using specific selectors from HTML
  private cartProductNames = () => this.iframe.locator('.product-line-info a.label');
  private cartProductPrices = () => this.iframe.locator('.current-price .price');
  private productLineGrids = () => this.iframe.locator('.product-line-grid');
    
  // Quantity controls - using specific class and name attributes
  private quantityInputs = () => this.iframe.locator('input.js-cart-line-product-quantity[name="product-quantity-spin"]');
  
  // Remove buttons - using specific class and data attributes
  private removeButtons = () => this.iframe.locator('a.remove-from-cart[data-link-action="delete-from-cart"]');

  // Checkout and navigation
  private proceedToCheckoutButton = () => this.iframe.locator('a:has-text("Proceed to checkout")');
  private continueShoppingButton = () => this.iframe.locator('button:has-text("Continue shopping")');
  
  // Cart totals and summary - using specific IDs and classes
  private cartTotal = () => this.iframe.locator('.cart-summary-line.cart-total .value');
  private cartSubtotal = () => this.iframe.locator('#cart-subtotal-products .value');
  private cartSummary = () => this.iframe.locator('.card.cart-summary');
  private cartDetailedTotals = () => this.iframe.locator('.cart-detailed-totals.js-cart-detailed-totals');

  // Cart item count - using specific class from header
  private cartItemCount = () => this.iframe.locator('.cart-products-count');
  private cartItemsLabel = () => this.iframe.locator('#cart-subtotal-products .label.js-subtotal');

  //Checkout and navigation
  private checkoutPageInformation = () => this.iframe.locator('#checkout-personal-information-step');

  // Empty cart state
  private emptyCartMessage = () => this.iframe.locator('.alert-warning, .cart-overview:has-text("Your shopping cart is empty")');
  
  // Page verification
  private shoppingCartTitle = () => this.iframe.locator('h1:has-text("Shopping Cart")');

  constructor(page: Page, iframe?: any) {
    super(page, iframe);
  }

  async getCartItemCount(): Promise<number> {
    try {
      const items = await this.cartItems().count();
      return items;
    } catch {
      return 0;
    }
  }

  async getCartItemNames(): Promise<string[]> {
    const names: string[] = [];
    const items = await this.cartProductNames().all();
    for (const item of items) {
      const name = await item.textContent();
      if (name) names.push(name.trim());
    }
    return names;
  }

  async getCartItemPrices(): Promise<string[]> {
    const prices: string[] = [];
    const priceElements = await this.cartProductPrices().all();
    for (const price of priceElements) {
      const priceText = await price.textContent();
      if (priceText) prices.push(priceText.trim());
    }
    return prices;
  }

  async updateQuantity(itemIndex: number, quantity: number): Promise<void> {
    const quantityInputs = await this.quantityInputs().all();
    if (quantityInputs.length > itemIndex) {
      const input = quantityInputs[itemIndex];
      
      // Clear and fill new quantity
      await input.clear();
      await input.fill(quantity.toString());
      
      // PrestaShop automatically updates on blur or Enter
      await input.blur();
      
      // Wait for the cart to update
      await this.page.waitForTimeout(2000); // Allow time for AJAX update
      await this.page.waitForLoadState('domcontentloaded');
    }
  }

  async removeItem(itemIndex: number): Promise<void> {
    const removeButtons = await this.removeButtons().all();
    if (removeButtons.length > itemIndex) {
      await removeButtons[itemIndex].click();
      await this.page.waitForTimeout(2000); // Allow time for removal
      await this.page.waitForLoadState('domcontentloaded');
    }
  }

  async removeAllItems(): Promise<void> {
    const removeButtons = await this.removeButtons().all();
    for (let i = removeButtons.length - 1; i >= 0; i--) {
      await removeButtons[i].click();
      await this.page.waitForTimeout(2000); // Allow time for removal
      await this.page.waitForLoadState('domcontentloaded');
    }
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutButton().waitFor();
    await this.proceedToCheckoutButton().click();
    await this.page.waitForLoadState('domcontentloaded');
    // Wait for checkout page to load
    await this.checkoutPageInformation().waitFor().catch(() => {
      // Checkout page may not have loaded properly
    });
  }

  async proceedToCheckoutAndCartSummary(): Promise<void> {
    await this.proceedToCheckoutButton().waitFor();
    await this.proceedToCheckoutButton().click();
    await this.page.waitForLoadState('domcontentloaded');
    await this.shoppingCartTitle().waitFor().catch(() => {
      // Cart page may not have loaded properly
    });
  }

  async getCartTotal(): Promise<string> {
    try {
      await this.cartTotal().waitFor();
      return await this.cartTotal().textContent() || '';
    } catch {
      return '';
    }
  }

  async verifyCartIsEmpty(): Promise<boolean> {
    try {
      await this.emptyCartMessage().waitFor({ timeout: 5000 });
      return true;
    } catch {
      const itemCount = await this.getCartItemCount();
      return itemCount === 0;
    }
  }

  async verifyCartIsNotEmpty(): Promise<boolean> {
    const itemCount = await this.getCartItemCount();
    return itemCount > 0;
  }

  async verifyProductInCart(productName: string): Promise<boolean> {
    const cartItems = await this.getCartItemNames();
    return cartItems.some(item => item.toLowerCase().includes(productName.toLowerCase()));
  }

  async continueShopping(): Promise<void> {
      await this.continueShoppingButton().click();
      await this.navigateToHomePageByHomeLogoButton();
  }

  async verifyCartPageLoaded(): Promise<void> {
    // Check if we're on cart page by looking for cart elements
    await expect(this.cartSummary()).toBeVisible({ timeout: 10000 });
  }

  async getQuantityForItem(itemIndex: number): Promise<number> {
    const quantityInputs = await this.quantityInputs().all();
    if (quantityInputs.length > itemIndex) {
      const value = await quantityInputs[itemIndex].inputValue();
      return parseInt(value) || 1;
    }
    return 0;
  }

  async waitForCartUpdate(): Promise<void> {
    await this.page.waitForTimeout(2000);
    await this.page.waitForLoadState('domcontentloaded');
  }

  // Enhanced methods using specific PrestaShop selectors
  async getProductByDataId(productId: string): Promise<any> {
    return this.page.locator(`input.js-cart-line-product-quantity[data-product-id="${productId}"]`).locator('..').locator('..');
  }

  async removeProductByDataId(productId: string): Promise<void> {
    const removeButton = this.page.locator(`a.remove-from-cart[data-id-product="${productId}"]`);
    await removeButton.click();
    await this.page.waitForTimeout(2000); // Allow time for removal
    await this.page.waitForLoadState('domcontentloaded');
  }

  async updateQuantityByProductId(productId: string, quantity: number): Promise<void> {
    const quantityInput = this.page.locator(`input.js-cart-line-product-quantity[data-product-id="${productId}"]`);
    await quantityInput.clear();
    await quantityInput.fill(quantity.toString());
    await quantityInput.blur();
    await this.page.waitForTimeout(2000); // Allow time for quantity update
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getCartItemsCount(): Promise<string> {
    // Gets the count from the header cart icon
    const countText = await this.cartItemCount().textContent();
    return countText ? countText.replace(/[()]/g, '') : '0';
  }

  async getCartSubtotal(): Promise<string> {
    return await this.cartSubtotal().textContent() || '';
  }

  async verifyShoppingCartTitle(): Promise<void> {
    await expect(this.shoppingCartTitle()).toBeVisible();
  }

  async getProductAttributes(): Promise<{productId: string, quantity: string, price: string}[]> {
    const items: {productId: string, quantity: string, price: string}[] = [];
    const quantityInputs = await this.quantityInputs().all();
    
    for (const input of quantityInputs) {
      const productId = await input.getAttribute('data-product-id') || '';
      const quantity = await input.inputValue();
      const priceElement = input.locator('../..//span.product-price strong');
      const price = await priceElement.textContent() || '';
      
      items.push({ productId, quantity, price });
    }
    
    return items;
  }
}