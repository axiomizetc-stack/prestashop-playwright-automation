import { Page, expect } from '@playwright/test';
import { HomePage } from './home-page';

export class CheckoutPage extends HomePage {
  // Personal Information Step
  private personalInfoStep = () => this.iframe.locator('#checkout-personal-information-step');
  private guestOrderTab = () => this.iframe.locator('a[href="#checkout-guest-form"]');
  
  // Guest Form Fields
  private genderMr = () => this.iframe.locator('#field-id_gender-1');
  private genderMrs = () => this.iframe.locator('#field-id_gender-2');
  private firstNameField = () => this.iframe.locator('#field-firstname');
  private lastNameField = () => this.iframe.locator('#field-lastname');
  private emailField = () => this.iframe.locator('#field-email').first();
  private passwordField = () => this.iframe.locator('#field-password').first();
  private birthdayField = () => this.iframe.locator('#field-birthday');
  
  // Checkboxes
  private receiveOffersCheckbox = () => this.iframe.locator('input[name="optin"]');
  private termsCheckbox = () => this.iframe.locator('input[name="psgdpr"]');
  private newsletterCheckbox = () => this.iframe.locator('input[name="newsletter"]');
  private privacyCheckbox = () => this.iframe.locator('input[name="customer_privacy"]');
  
  // Continue Button
  private continueButton = () => this.iframe.getByRole('button', { name: 'Continue' });
  
  // Checkout Steps
  private addressesStep = () => this.iframe.locator('#checkout-addresses-step');
  private deliveryStep = () => this.iframe.locator('#checkout-delivery-step');
  private paymentStep = () => this.iframe.locator('#checkout-payment-step');

  // Address Form Fields
  private aliasField = () => this.iframe.locator('#field-alias');
  private addressFirstNameField = () => this.iframe.locator('#field-firstname');
  private addressLastNameField = () => this.iframe.locator('#field-lastname');
  private companyField = () => this.iframe.locator('#field-company');
  private address1Field = () => this.iframe.locator('#field-address1');
  private address2Field = () => this.iframe.locator('#field-address2');
  private cityField = () => this.iframe.locator('#field-city');
  private stateField = () => this.iframe.locator('#field-id_state');
  private postalCodeField = () => this.iframe.locator('#field-postcode');
  private countryField = () => this.iframe.locator('#field-id_country');
  private phoneField = () => this.iframe.locator('#field-phone');
  private useAsInvoiceCheckbox = () => this.iframe.locator('#use_same_address');
  private addressSubmitButton = () => this.iframe.locator('button[name="confirm-addresses"]');

  private acceptTermsCheckbox = () => this.iframe.locator('input[name="conditions_to_approve[terms-and-conditions]"]');


  
  // Order Summary
  private orderSummary = () => this.iframe.locator('#js-checkout-summary');
  private orderTotal = () => this.iframe.locator('.cart-summary-line.cart-total .value');
  private productCount = () => this.iframe.locator('.cart-summary-products p').first();

  constructor(page: Page, iframe?: any) {
    super(page, iframe);
  }

  async verifyCheckoutPageLoaded(): Promise<void> {
    await expect(this.personalInfoStep()).toBeVisible();
    await expect(this.orderSummary()).toBeVisible();
  }

  async selectGuestOrder(): Promise<void> {
    await this.guestOrderTab().click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async fillPersonalInformation(customerInfo: {
    gender?: 'mr' | 'mrs';
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
    birthday?: string;
  }): Promise<void> {
    // Select gender
    if (customerInfo.gender === 'mr') {
      await this.genderMr().click();
    } else if (customerInfo.gender === 'mrs') {
      await this.genderMrs().click();
    }

    // Fill required fields
    await this.firstNameField().waitFor();
    await this.firstNameField().fill(customerInfo.firstName);
    await this.lastNameField().fill(customerInfo.lastName);
    await this.emailField().fill(customerInfo.email);

    // Fill optional fields
    if (customerInfo.password) {
      await this.passwordField().fill(customerInfo.password);
    }

    if (customerInfo.birthday) {
      await this.birthdayField().fill(customerInfo.birthday);
    }
  }

  async clickOnContinueButton(): Promise<void> {
    await this.continueButton().click();
  }

  async clickOnAcceptTermsCheckbox(): Promise<void> {
    await this.acceptTermsCheckbox().click();
  }

  async verifyAcceptTermsCheckboxIsChecked(): Promise<void> {
    const isChecked = await this.acceptTermsCheckbox().isChecked();
    expect(isChecked).toBeTruthy();
  }

  async acceptTermsAndConditions(): Promise<void> {
    try {
      // Wait for and check terms checkbox
      await this.termsCheckbox().waitFor({ timeout: 10000 });
      if (!(await this.termsCheckbox().isChecked())) {
        await this.termsCheckbox().check();
      }
      
      // Wait for and check privacy checkbox
      await this.privacyCheckbox().waitFor({ timeout: 5000 });
      if (!(await this.privacyCheckbox().isChecked())) {
        await this.privacyCheckbox().check();
      }
    } catch (error) {
      throw error;
    }
  }

  async subscribeToNewsletter(): Promise<void> {
    await this.newsletterCheckbox().check();
  }

  async acceptOffers(): Promise<void> {
    await this.receiveOffersCheckbox().check();
  }

  async proceedToNextStep(): Promise<void> {
    await this.continueButton().waitFor({ timeout: 10000 });
    await this.continueButton().scrollIntoViewIfNeeded();
    await expect(this.continueButton()).toBeEnabled();
    
    // Setup network interceptor for order endpoint
    const orderResponsePromise = this.page.waitForResponse(response => 
      response.url().includes('/order') && response.status() === 200
    );
    
    await this.continueButton().click();
    
    // Wait for successful order endpoint response
    try {
      await orderResponsePromise;
    } catch (error) {
      // Fallback to basic wait if endpoint not captured
      await this.page.waitForLoadState('domcontentloaded');
    }
  }

  async getOrderTotal(): Promise<string> {
    await this.orderTotal().waitFor();
    return await this.orderTotal().textContent() || '';
  }

  async getProductCount(): Promise<string> {
    await this.productCount().waitFor();
    return await this.productCount().textContent() || '';
  }

  async verifyOrderSummary(): Promise<void> {
    await expect(this.orderSummary()).toBeVisible();
    
    // Verify we have products in the order
    const productCount = await this.getProductCount();
    expect(productCount).toContain('item');
    
    // Verify we have a total amount
    const total = await this.getOrderTotal();
    expect(total).toMatch(/€\d+\.\d+/);
  }

  async isAddressesStepReachable(): Promise<boolean> {
    try {
      const addressStep = this.addressesStep();
      await addressStep.waitFor({ timeout: 5000 });
      const classAttr = await addressStep.getAttribute('class');
      return !classAttr?.includes('-unreachable');
    } catch (error) {
      return false;
    }
  }

  async getCurrentStep(): Promise<string> {
    // Check which step is currently active by checking the class attribute
    try {
      const personalInfoClass = await this.personalInfoStep().getAttribute('class');
      if (personalInfoClass?.includes('-current')) {
        return 'personal-information';
      }

      const addressesClass = await this.addressesStep().getAttribute('class');
      if (addressesClass?.includes('-current')) {
        return 'addresses';
      }

      const deliveryClass = await this.deliveryStep().getAttribute('class');
      if (deliveryClass?.includes('-current')) {
        return 'delivery';
      }

      const paymentClass = await this.paymentStep().getAttribute('class');
      if (paymentClass?.includes('-current')) {
        return 'payment';
      }

      // Additional check: if we're on order confirmation page
      const url = this.page.url();
      if (url.includes('order-confirmation')) {
        return 'confirmation';
      }
    } catch (error) {
      // Silent error handling
    }
    
    return 'unknown';
  }

  async isPersonalInformationStepActive(): Promise<boolean> {
    try {
      // Check if the personal information form is visible and active
      const isFormVisible = await this.firstNameField().isVisible();
      const isFormEnabled = await this.firstNameField().isEnabled();
      return isFormVisible && isFormEnabled;
    } catch (error) {
      return false;
    }
  }



  async fillAddressInformation(addressInfo: {
    alias?: string;
    firstName?: string;
    lastName?: string;
    company?: string;
    address1: string;
    address2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    phone?: string;
    useAsInvoice?: boolean;
  }): Promise<void> {
    await this.address1Field().waitFor({ timeout: 10000 });

    if (addressInfo.alias) {
      await this.aliasField().clear();
      await this.aliasField().fill(addressInfo.alias);
    }

    if (addressInfo.firstName) {
      await this.addressFirstNameField().clear();
      await this.addressFirstNameField().fill(addressInfo.firstName);
    }
    if (addressInfo.lastName) {
      await this.addressLastNameField().clear();
      await this.addressLastNameField().fill(addressInfo.lastName);
    }

    if (addressInfo.company) {
      await this.companyField().clear();
      await this.companyField().fill(addressInfo.company);
    }

    await this.address1Field().clear();
    await this.address1Field().fill(addressInfo.address1);
    
    if (addressInfo.address2) {
      await this.address2Field().clear();
      await this.address2Field().fill(addressInfo.address2);
    }

    await this.cityField().clear();
    await this.cityField().fill(addressInfo.city);

    await this.countryField().selectOption({ label: addressInfo.country });
    await this.page.waitForTimeout(2000);

    if (addressInfo.state) {
      await this.stateField().waitFor({ timeout: 5000 });
      await this.stateField().selectOption({ label: addressInfo.state });
    }

    await this.postalCodeField().clear();
    await this.postalCodeField().fill(addressInfo.postalCode);

    if (addressInfo.phone) {
      await this.phoneField().clear();
      await this.phoneField().fill(addressInfo.phone);
    }

    if (addressInfo.useAsInvoice === false) {
      await this.useAsInvoiceCheckbox().uncheck();
    } else {
      if (!(await this.useAsInvoiceCheckbox().isChecked())) {
        await this.useAsInvoiceCheckbox().check();
      }
    }
  }

  async submitAddressForm(): Promise<void> {
    await this.addressSubmitButton().waitFor({ timeout: 10000 });
    await this.addressSubmitButton().scrollIntoViewIfNeeded();
    await expect(this.addressSubmitButton()).toBeEnabled();
    await this.addressSubmitButton().click();
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(2000);
  }

  async verifyAddressStep(): Promise<void> {
    await expect(this.addressesStep()).toBeVisible();
    await expect(this.address1Field()).toBeVisible();
  }

  async isAddressStepActive(): Promise<boolean> {
    try {
      const isVisible = await this.address1Field().isVisible();
      const classAttr = await this.addressesStep().getAttribute('class');
      const isCurrent = classAttr?.includes('-current') || false;
      return isVisible && isCurrent;
    } catch (error) {
      return false;
    }
  }

  async waitForStepTransition(targetStep: string, timeout: number = 15000): Promise<boolean> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      const currentStep = await this.getCurrentStep();
      
      if (targetStep === 'addresses') {
        const isReachable = await this.isAddressesStepReachable();
        const isActive = await this.isAddressStepActive();
        if (isReachable || isActive || currentStep === 'addresses') {
          return true;
        }
      }
      if ((targetStep === 'addresses' && (currentStep === 'delivery' || currentStep === 'payment')) ||
          (targetStep === 'delivery' && currentStep === 'payment')) {
        return true;
      }
      
      await this.page.waitForTimeout(1000);
    }
    
    return false;
  }
}