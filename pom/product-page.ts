import { Page, expect } from '@playwright/test';
import { HomePage } from './home-page';

export class ProductPage extends HomePage {
  // Essential product selectors
  private productTitle = () => this.iframe.locator('h1.h1');
  private addToCartButton = () => this.iframe.locator('button.btn.btn-primary.add-to-cart[data-button-action="add-to-cart"]');
  private quantityInput = () => this.iframe.locator('#quantity_wanted');
  private cartItemCount = () => this.iframe.locator('span.cart-products-count');

  constructor(page: Page, iframe?: any) {
    super(page, iframe);
  }

  async getQuantity(): Promise<number> {
    const quantityValue = await this.quantityInput().inputValue();
    return parseInt(quantityValue) || 1;
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton().waitFor();
    await this.addToCartButton().click();
    
    // Wait for cart update - PrestaShop updates cart count immediately
    await this.page.waitForTimeout(2000);
    await this.page.waitForLoadState('domcontentloaded');
    
    // Wait for cart count to update
    const cartCounter = this.cartItemCount();
    await cartCounter.waitFor({ timeout: 10000 });
  }

  async verifyProductAddedToCart(): Promise<boolean> {
    // Check if cart count has increased by looking at cart counter
    try {
      const cartCounter = this.cartItemCount();
      await cartCounter.waitFor({ timeout: 5000 });
      const countText = await cartCounter.textContent();
      const count = parseInt(countText?.replace(/[()]/g, '') || '0');
      return count > 0;
    } catch (error) {
      return false;
    }
  }

  async verifyProductPageLoaded(): Promise<void> {
    await expect(this.productTitle()).toBeVisible();
    await expect(this.addToCartButton()).toBeVisible();
  }
}