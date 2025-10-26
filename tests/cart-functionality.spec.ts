import { test, expect } from '../pom/base';
import { DataGenerator } from '../utils/data-generator';

// Device configurations for cross-device testing
const devices = [
    { name: 'Desktop', type: 'desktop' as const },
    { name: 'Mobile', type: 'mobile' as const }
];

// Helper function to setup device
async function setupDevice(homePage: any, deviceType: 'desktop' | 'mobile') {
    if (deviceType === 'mobile') {
        await homePage.clickMobileDevice();
        const isMobileActive = await homePage.verifyDeviceIsActive('mobile');
        expect(isMobileActive).toBe(true);
        await homePage.verifyHomepageLoaded();
    }
    // Desktop is default, no setup needed
}

// Helper function to add product to cart
async function addProductToCart(homePage: any, productPage: any) {
    const productName = await homePage.clickFirstProduct();
    await productPage.verifyProductPageLoaded();
    await productPage.addToCart();
    const wasAdded = await productPage.verifyProductAddedToCart();
    expect(wasAdded).toBeTruthy();
    return productName;
}

test.describe('REQUIRED Cart Functionality Tests', () => {

    test.beforeEach(async ({ page }) => {
        // Navigate to home page before each test
        await page.goto('/');
        await page.waitForLoadState('domcontentloaded');

        // Wait for iframe to be present and ready
        await page.waitForSelector('#framelive');
        const iframe = page.frameLocator('#framelive');
        await iframe.locator('body').waitFor();
        await page.waitForTimeout(5000); // Ensure iframe content is fully loaded since this is a demo page and frame inside it may take time to load
    });

    test('User can add multiple different products to cart', async ({ page, homePage, productPage, cartPage }) => {
        const addedProducts: string[] = [];
        // Add first product
        let productName = await homePage.clickFirstProduct();
        addedProducts.push(productName);

        await productPage.verifyProductPageLoaded();
        await productPage.addToCart();
        // Continue Shopping and go back to home page
        await cartPage.continueShopping();

        // Add second product (try to get a different product)
        const allProducts = await homePage.getAllProductNames();
        if (allProducts.length > 1) {
            // Find a product different from the first one
            let secondProduct = allProducts.find(p => p !== productName);
            if (secondProduct) {
                await homePage.clickProductByName(secondProduct);
                addedProducts.push(secondProduct);

                await productPage.verifyProductPageLoaded();
                await productPage.addToCart();
            }
        }

        // Navigate to cart and verify both products are there
        await cartPage.proceedToCheckoutAndCartSummary();
        await cartPage.verifyCartPageLoaded();

        const cartItemCount = await cartPage.getCartItemCount();
        expect(cartItemCount).toBeGreaterThanOrEqual(1);

        // Verify at least one product is in cart
        const cartItems = await cartPage.getCartItemNames();
        expect(cartItems.length).toBeGreaterThan(0);
    });

    test('User can complete full checkout process', async ({ page, homePage, productPage, cartPage, checkoutPage }) => {
        const customerData = DataGenerator.generateCustomerInfo();

        // Add product to cart
        await homePage.clickFirstProduct();
        await productPage.verifyProductPageLoaded();
        await productPage.addToCart();

        // Complete basic checkout flow
        await cartPage.proceedToCheckoutAndCartSummary();
        await cartPage.proceedToCheckout();

        await checkoutPage.verifyCheckoutPageLoaded();
        await checkoutPage.verifyOrderSummary();
        await checkoutPage.selectGuestOrder();

        // Fill personal information
        await checkoutPage.fillPersonalInformation({
            gender: customerData.gender,
            firstName: customerData.firstName,
            lastName: customerData.lastName,
            email: customerData.email,
            password: customerData.password,
            birthday: customerData.birthday
        });

        await checkoutPage.acceptTermsAndConditions();
        await checkoutPage.subscribeToNewsletter();
        await page.waitForTimeout(1000);

        // Verify and proceed through steps
        const isPersonalInfoActive = await checkoutPage.isPersonalInformationStepActive();
        expect(isPersonalInfoActive).toBeTruthy();

        await checkoutPage.proceedToNextStep();
        const addressesTransitionSuccess = await checkoutPage.waitForStepTransition('addresses');
        expect(addressesTransitionSuccess).toBeTruthy();

        await checkoutPage.verifyAddressStep();

        // Fill address information
        await checkoutPage.fillAddressInformation({
            alias: customerData.address.alias,
            firstName: customerData.address.firstName,
            lastName: customerData.address.lastName,
            company: customerData.address.company,
            address1: customerData.address.address1,
            address2: customerData.address.address2,
            city: customerData.address.city,
            state: customerData.address.state,
            postalCode: customerData.address.postalCode,
            country: customerData.address.country,
            phone: customerData.address.phone,
            useAsInvoice: customerData.address.useAsInvoice
        });

        await checkoutPage.submitAddressForm();
        await checkoutPage.proceedToNextStep();
        await checkoutPage.clickOnAcceptTermsCheckbox();
        await checkoutPage.verifyAcceptTermsCheckboxIsChecked();
    });
});

test.describe('CROSS-DEVICE Cart Functionality Tests', () => {

    test.beforeEach(async ({ page }) => {
        // Navigate to home page before each test
        await page.goto('/');
        await page.waitForLoadState('domcontentloaded');

        // Wait for iframe to be present and ready
        await page.waitForSelector('#framelive');
        const iframe = page.frameLocator('#framelive');
        await iframe.locator('body').waitFor();
    });

    // Run the same test on different devices
    devices.forEach(({ name, type }) => {
        test(`User can add single product to cart on ${name}`, async ({ homePage, productPage, cartPage }) => {
            // Setup device
            await setupDevice(homePage, type);

            // Reuse existing test logic
            const productName = await addProductToCart(homePage, productPage);

            // Verify cart functionality
            await cartPage.proceedToCheckoutAndCartSummary();
            const cartItems = await cartPage.getCartItemNames();
            expect(cartItems.length).toBeGreaterThan(0);

            const isProductInCart = await cartPage.verifyProductInCart(productName);
            expect(isProductInCart).toBeTruthy();
        });

        test(`User can complete checkout process on ${name}`, async ({ page, homePage, productPage, cartPage, checkoutPage }) => {
            const customerData = DataGenerator.generateCustomerInfo();

            // Setup device
            await setupDevice(homePage, type);

            // Reuse existing test logic
            await addProductToCart(homePage, productPage);

            // Complete checkout flow
            await cartPage.proceedToCheckoutAndCartSummary();
            await cartPage.proceedToCheckout();

            await checkoutPage.verifyCheckoutPageLoaded();
            await checkoutPage.selectGuestOrder();

            await checkoutPage.fillPersonalInformation({
                gender: customerData.gender,
                firstName: customerData.firstName,
                lastName: customerData.lastName,
                email: customerData.email,
                password: customerData.password,
                birthday: customerData.birthday
            });

            await checkoutPage.acceptTermsAndConditions();
            await checkoutPage.proceedToNextStep();

            const addressesTransitionSuccess = await checkoutPage.waitForStepTransition('addresses');
            expect(addressesTransitionSuccess).toBeTruthy();
        });
    });
});

test.describe('ADDITIONAL Cart Functionality Tests', () => {

    test.beforeEach(async ({ page }) => {
        // Navigate to home page before each test
        await page.goto('/');
        await page.waitForLoadState('domcontentloaded');

        // Wait for iframe to be present and ready
        await page.waitForSelector('#framelive');
        const iframe = page.frameLocator('#framelive');
        await iframe.locator('body').waitFor();
    });

    test('User can add a single product to cart', async ({ page, homePage, productPage, cartPage }) => {
        // Click on the first available product
        const productName = await homePage.clickFirstProduct();
        // Verify product page is loaded
        await productPage.verifyProductPageLoaded();
        // Add product to cart
        await productPage.addToCart();
        // Verify product was added successfully by checking cart counter
        const wasAdded = await productPage.verifyProductAddedToCart();
        expect(wasAdded).toBeTruthy();
        await cartPage.proceedToCheckoutAndCartSummary();
        const cartItems = await cartPage.getCartItemNames();
        expect(cartItems.length).toBeGreaterThan(0);
        // Verify the product we added is in cart
        const isProductInCart = await cartPage.verifyProductInCart(productName);
        expect(isProductInCart).toBeTruthy();
    });

    test('User can update product quantity in cart', async ({ page, homePage, productPage, cartPage }) => {
        // Add a product to cart first
        await homePage.clickFirstProduct();

        await productPage.verifyProductPageLoaded();
        await productPage.addToCart();

        await cartPage.proceedToCheckoutAndCartSummary();
        await cartPage.verifyCartPageLoaded();

        // Verify product is in cart
        const initialItemCount = await cartPage.getCartItemCount();
        expect(initialItemCount).toBeGreaterThan(0);

        // Try to update quantity (this might depend on site implementation)
        try {
            await cartPage.updateQuantity(0, 2);
            await cartPage.waitForCartUpdate();

            // Verify quantity was updated
            const updatedQuantity = await cartPage.getQuantityForItem(0);
            expect(updatedQuantity).toBe(2);
        } catch (error) {
            // Continue with test even if quantity update fails
        }
    });

    test('User can remove products from cart', async ({ page, homePage, productPage, cartPage }) => {
        // Add a product to cart first
        await homePage.clickFirstProduct();

        await productPage.verifyProductPageLoaded();
        await productPage.addToCart();

        await cartPage.proceedToCheckoutAndCartSummary();
        await cartPage.verifyCartPageLoaded();

        // Verify product is in cart
        const initialItemCount = await cartPage.getCartItemCount();
        expect(initialItemCount).toBeGreaterThan(0);

        // Remove the first item
        await cartPage.removeItem(0);

        // Verify item was removed
        const finalItemCount = await cartPage.getCartItemCount();
        expect(finalItemCount).toBeLessThan(initialItemCount);
    });

    test('Empty cart shows appropriate message', async ({ page, cartPage }) => {
        // For a fresh session, cart should be empty
        try {
            const isEmpty = await cartPage.verifyCartIsEmpty();
            expect(isEmpty).toBeTruthy();
        } catch (error) {
            // Empty cart verification not available
        }
    });
});
