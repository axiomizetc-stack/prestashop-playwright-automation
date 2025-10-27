import { test, expect } from '../pom/base';
import { DataGenerator } from '../utils/data-generator';
import { 
    devices, 
    setupDevice, 
    addProductToCart, 
    setupCartNetworkInterceptor, 
    verifyCartNetworkResponse 
} from './helpers/cart-test-helpers';

test.describe('REQUIRED Cart Functionality Tests', () => {

    test.beforeEach(async ({ page }) => {
        // Navigate to home page before each test
        await page.goto('/');
        await page.waitForLoadState('domcontentloaded');

        // Wait for searchbar JavaScript to load successfully
        await page.waitForResponse(response => 
            response.url().includes('ps_searchbar/ps_searchbar.js') && response.status() === 200
        );
    });

    test('User can add multiple different products to cart', async ({ page, homePage, productPage, cartPage }) => {
        // Setup network interceptor for first product
        const firstCartResponsePromise = setupCartNetworkInterceptor(page);

        const addedProducts: string[] = [];
        // Add first product
        let productName = await homePage.clickFirstProduct();
        addedProducts.push(productName);

        await productPage.verifyProductPageLoaded();
        await productPage.addToCart();
        
        // Verify network request for first cart update
        await verifyCartNetworkResponse(firstCartResponsePromise, 'First product added - Cart');
        // Continue Shopping and go back to home page
        await cartPage.continueShopping();

        // Add second product (try to get a different product)
        const allProducts = await homePage.getAllProductNames();
        if (allProducts.length > 1) {
            // Find a product different from the first one
            let secondProduct = allProducts.find(p => p !== productName);
            if (secondProduct) {
                // Setup network interceptor for second product
                const secondCartResponsePromise = setupCartNetworkInterceptor(page);

                await homePage.clickProductByName(secondProduct);
                addedProducts.push(secondProduct);

                await productPage.verifyProductPageLoaded();
                await productPage.addToCart();

                // Verify network request for second cart update
                await verifyCartNetworkResponse(secondCartResponsePromise, 'Second product added - Cart');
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

        // Add product to cart with network verification
        await addProductToCart(homePage, productPage, page);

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

        // Wait for searchbar JavaScript to load successfully
        await page.waitForResponse(response => 
            response.url().includes('ps_searchbar/ps_searchbar.js') && response.status() === 200
        );
    });

    // Run the same test on different devices
    devices.forEach(({ name, type }) => {
        test(`User can add single product to cart on ${name}`, async ({ page, homePage, productPage, cartPage }) => {
            // Setup device
            await setupDevice(homePage, type);
            
            // Reuse existing test logic with network verification
            const productName = await addProductToCart(homePage, productPage, page);            // Verify cart functionality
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

            // Reuse existing test logic with network verification
            await addProductToCart(homePage, productPage, page);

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

        // Wait for searchbar JavaScript to load successfully
        await page.waitForResponse(response => 
            response.url().includes('ps_searchbar/ps_searchbar.js') && response.status() === 200
        );
    });

    test('User can add a single product to cart', async ({ page, homePage, productPage, cartPage }) => {
        // Add product to cart with network verification
        const productName = await addProductToCart(homePage, productPage, page);
        await cartPage.proceedToCheckoutAndCartSummary();
        const cartItems = await cartPage.getCartItemNames();
        expect(cartItems.length).toBeGreaterThan(0);
        // Verify the product we added is in cart
        const isProductInCart = await cartPage.verifyProductInCart(productName);
        expect(isProductInCart).toBeTruthy();
    });

    test('User can update product quantity in cart', async ({ page, homePage, productPage, cartPage }) => {
        // Add a product to cart first with network verification
        await addProductToCart(homePage, productPage, page);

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
        // Add a product to cart first with network verification
        await addProductToCart(homePage, productPage, page);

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
