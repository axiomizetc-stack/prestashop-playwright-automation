import { Page, expect } from '@playwright/test';

export class HomePage {
  protected page: Page;
  protected iframe: any;
  
  // Common elements available across all pages
  protected homeLogo = () => this.iframe.getByAltText('PrestaShop');
  protected topMenu = () => this.iframe.locator('#top-menu');

  // Device selectors
  private desktopDevice = () => this.page.locator('#devices a.change-device.desktop');
  private tabletHDevice = () => this.page.locator('#devices a.change-device.tablet-h');
  private tabletVDevice = () => this.page.locator('#devices a.change-device.tablet-v');
  private mobileDevice = () => this.page.locator('#devices a.change-device.mobile');
  private activeDevice = () => this.page.locator('#devices a.change-device.active');



  // HomePage specific elements
  private productCards = () => this.iframe.locator('article.product-miniature.js-product-miniature');
  private productLinks = () => this.iframe.locator('h3.product-title a');
  private popularProductsSection = () => this.iframe.locator('section.featured-products').first();
  private section = () => this.iframe.locator('#content');

  constructor(page: Page, iframe?: any) {
    this.page = page;
    this.iframe = iframe || page; // fallback to page if no iframe provided
  }

  // Common methods available across all pages 
  async clickHomeLogo(): Promise<void> {
    await this.homeLogo().click();
  }

  async isHomeLogoVisible(): Promise<boolean> {
    return await this.homeLogo().isVisible();
  }

  async navigateToHomePageByUrl(): Promise<void> {
    await this.page.goto('/');
    await this.topMenu().waitFor();
    await this.popularProductsSection().waitFor();
  }

  async navigateToHomePageByHomeLogoButton(): Promise<void> {
    await this.homeLogo().click();
    await this.topMenu().waitFor();
    await this.popularProductsSection().waitFor();
  }

  async getProductByName(productName: string): Promise<any> {
    const products = await this.productCards().all();
    for (const product of products) {
      const title = await product.locator('h3.product-title a').textContent();
      if (title && title.includes(productName)) {
        return product;
      }
    }
    return null;
  }

  async clickProductByName(productName: string): Promise<void> {
    const product = await this.getProductByName(productName);
    if (product) {
      await product.locator('h3.product-title a').click();
      // Wait for product page to load inside iframe
      await this.iframe.locator('h1.h1').waitFor({ timeout: 10000 });
    } else {
      throw new Error(`Product "${productName}" not found on the page`);
    }
  }

  async clickFirstProduct(): Promise<string> {
    await this.popularProductsSection().waitFor();
    const firstProduct = this.productCards().first();
    const productName = await firstProduct.locator('h3.product-title a').textContent() || '';
    await firstProduct.locator('h3.product-title a').click();
    // Wait for product page to load inside iframe
    await this.iframe.locator('h1.h1').waitFor({ timeout: 10000 });
    return productName;
  }



  async verifyHomepageLoaded(): Promise<void> {
    await expect(this.section()).toBeVisible();
    await expect(this.productCards().first()).toBeVisible();
  }

  async getAllProductNames(): Promise<string[]> {
    const products = await this.productLinks().all();
    const names: string[] = [];
    for (const product of products) {
      const name = await product.textContent();
      if (name) names.push(name.trim());
    }
    return names;
  }

  // Device switching methods
  async clickDesktopDevice(): Promise<void> {
    await this.desktopDevice().waitFor();
    await this.desktopDevice().click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async clickTabletHorizontalDevice(): Promise<void> {
    await this.tabletHDevice().waitFor();
    await this.tabletHDevice().click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async clickTabletVerticalDevice(): Promise<void> {
    await this.tabletVDevice().waitFor();
    await this.tabletVDevice().click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async clickMobileDevice(): Promise<void> {
    await this.mobileDevice().waitFor();
    await this.mobileDevice().click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getActiveDevice(): Promise<string> {
    const activeElement = await this.activeDevice();
    const classList = await activeElement.getAttribute('class') || '';
    
    if (classList.includes('desktop')) return 'desktop';
    if (classList.includes('tablet-h')) return 'tablet-horizontal';
    if (classList.includes('tablet-v')) return 'tablet-vertical';
    if (classList.includes('mobile')) return 'mobile';
    
    return 'unknown';
  }

  async verifyDeviceIsActive(deviceType: 'desktop' | 'tablet-h' | 'tablet-v' | 'mobile'): Promise<boolean> {
    const activeDevice = await this.activeDevice();
    const classList = await activeDevice.getAttribute('class') || '';
    return classList.includes(deviceType);
  }

}