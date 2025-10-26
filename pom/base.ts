import { test as base, expect } from "@playwright/test";
import { HomePage } from "./home-page";
import { ProductPage } from "./product-page";
import { CartPage } from "./cart-page";
import { CheckoutPage } from "./checkout-page";

// Define the fixture type for your custom fixture
type MyFixtures = {
  homePage: HomePage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

export const test = base.extend<MyFixtures>({

  homePage: async ({ page }, use) => {
    // Wait for iframe and get its content
    const iframe = page.frameLocator('#framelive');
    const homePage = new HomePage(page, iframe);
    await use(homePage);
  },
  productPage: async ({ page }, use) => {
    // Wait for iframe and get its content
    const iframe = page.frameLocator('#framelive');
    const productPage = new ProductPage(page, iframe);
    await use(productPage);
  },
  cartPage: async ({ page }, use) => {
    // Wait for iframe and get its content
    const iframe = page.frameLocator('#framelive');
    const cartPage = new CartPage(page, iframe);
    await use(cartPage);
  },
  checkoutPage: async ({ page }, use) => {
    // Wait for iframe and get its content
    const iframe = page.frameLocator('#framelive');
    const checkoutPage = new CheckoutPage(page, iframe);
    await use(checkoutPage);
  }
});

export { expect };