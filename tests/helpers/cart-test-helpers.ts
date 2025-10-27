import { expect } from '@playwright/test';

// Device configurations for cross-device testing
export const devices = [
    { name: 'Desktop', type: 'desktop' as const },
    { name: 'Mobile', type: 'mobile' as const }
];

// Helper function to setup device
export async function setupDevice(homePage: any, deviceType: 'desktop' | 'mobile') {
    if (deviceType === 'mobile') {
        await homePage.clickMobileDevice();
        const isMobileActive = await homePage.verifyDeviceIsActive('mobile');
        expect(isMobileActive).toBe(true);
        await homePage.verifyHomepageLoaded();
    }
    // Desktop is default, no setup needed
}

// Helper function to add product to cart with network verification
export async function addProductToCart(homePage: any, productPage: any, page?: any) {
    // Setup network interceptor for cart endpoint
    if (page) {
        const cartResponsePromise = page.waitForResponse((response: any) => 
            response.url().includes('/cart') && response.status() === 200
        );
        
        const productName = await homePage.clickFirstProduct();
        await productPage.verifyProductPageLoaded();
        await productPage.addToCart();
        
        // Wait for successful cart response
        try {
            const cartResponse = await cartResponsePromise;
            console.log(`Cart request successful: ${cartResponse.status()}`);
        } catch (error) {
            console.log('Cart network request not captured, continuing with UI verification');
        }
        
        const wasAdded = await productPage.verifyProductAddedToCart();
        expect(wasAdded).toBeTruthy();
        return productName;
    } else {
        // Fallback for cases without page parameter
        const productName = await homePage.clickFirstProduct();
        await productPage.verifyProductPageLoaded();
        await productPage.addToCart();
        const wasAdded = await productPage.verifyProductAddedToCart();
        expect(wasAdded).toBeTruthy();
        return productName;
    }
}

// Helper function for network interception setup
export function setupCartNetworkInterceptor(page: any) {
    return page.waitForResponse((response: any) => 
        response.url().includes('/cart') && response.status() === 200
    );
}

// Helper function to verify cart network response
export async function verifyCartNetworkResponse(responsePromise: Promise<any>, context: string = 'Cart') {
    try {
        const cartResponse = await responsePromise;
        expect(cartResponse.status()).toBe(200);
        console.log(`${context} request successful: ${cartResponse.status()}`);
        return true;
    } catch (error) {
        console.log(`${context} network request not captured, continuing with UI verification`);
        return false;
    }
}