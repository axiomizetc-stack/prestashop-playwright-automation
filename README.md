# PrestaShop Cart Functionality Automation

This project is a comprehensive test automation suite for the cart functionality of the PrestaShop demo store using Playwright. It provides extensive testing of e-commerce cart operations including adding products, managing quantities, and complete checkout processes across multiple browsers and devices with a focus on eliminating code duplication through shared utilities.

## ✨ Project Features

- **Clean Architecture**: Simple and maintainable test structure with helper functions
- **Page Object Model**: Well-structured, reusable test code components
- **Cross-Device Testing**: Desktop and Mobile device testing using demo site's device switching
- **Comprehensive Testing**: Complete cart functionality and checkout process
- **Dynamic Test Data**: Fresh customer data generated for each test run
- **Device Switching**: Built-in methods for testing responsive behavior
- **Video Recording**: Automatic recording of failed tests for debugging
- **CI/CD Ready**: Configured for continuous integration environments

## 🎯 Test Coverage

The automated tests cover the following cart functionality scenarios:

### ✅ Acceptance Criteria Covered:
- **Add Multiple Products**: Users can add more than one product to the cart
- **Place Orders**: Users can place an order from the cart
- **Cross-Device Testing**: Tests run on both Desktop and Mobile device views
- **Cross-browser Support**: Primary browser (Chromium) with additional browsers available

### 📋 Test Scenarios:

#### Cart Operations:
1. **Single Product Addition**: Add one product to cart and verify
2. **Multiple Products Addition**: Add different products to cart
3. **Quantity Management**: Update product quantities in cart
4. **Product Removal**: Remove products from cart
5. **Checkout Navigation**: Proceed from cart to checkout
6. **Empty Cart Handling**: Appropriate messaging for empty cart

#### Comprehensive Testing:
7. **Full Checkout Process**: Complete end-to-end checkout with dynamic customer data
8. **Address Management**: Fill and validate address information
9. **Cross-Device Testing**: Same tests run on both Desktop and Mobile device views
10. **Dynamic Data Generation**: Fresh customer information for each test run

## 🛠 Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

## 🚀 Installation

1. **Clone or download this project**
2. **Navigate to the project directory**:
   ```bash
   cd PlaywrightBaseProject
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Install Playwright browsers**:
   ```bash
   npm run install-browsers
   ```

## 🧪 Running Tests

### Quick Start
```bash
# Run all tests (includes cross-device testing)
npm test

# Run tests with browser visible (headed mode)
npm run test:headed

# Run specific cart functionality tests
npm run test:cart

# Run cart tests with browser visible
npm run test:cart:headed
```

### Specific Test Execution
```bash
# Run specific test file
npx playwright test cart-functionality.spec.ts

# Run tests on different browsers (activate in playwright.config.ts first)
npm run test:chromium    # Currently active
npm run test:firefox     # Commented out - uncomment in config to use
npm run test:webkit      # Commented out - uncomment in config to use

# Run device-specific tests
npm run test:mobile      # Run only mobile device tests
npx playwright test --grep "Desktop"  # Run only desktop tests
npx playwright test --grep "Mobile"   # Run only mobile tests
```

### Development & Debugging
```bash
# Run tests in debug mode (step-by-step execution)
npm run test:debug

# Run tests with slow motion for better visibility
npm run test:record

# Run specific cross-device tests
npx playwright test --grep "CROSS-DEVICE"
```

### Test Reports
```bash
# View test results in HTML report
npm run show-report
```

## 📁 Project Structure

```
PlaywrightBaseProject/
├── tests/
│   ├── cart-functionality.spec.ts             # All cart functionality tests
│   └── helpers/
│       └── cart-test-helpers.ts                # Reusable test helper functions
├── pom/                                        # Page Object Model
│   ├── base.ts                                 # Test fixtures and base setup
│   ├── home-page.ts                            # Home page interactions
│   ├── product-page.ts                         # Product page interactions
│   ├── cart-page.ts                            # Cart page interactions
│   ├── checkout-page.ts                        # Complete checkout process  
├── utils/
│   └── data-generator.ts                      # Dynamic test data generation
├── playwright.config.ts                       # Playwright configuration
├── package.json                               # Project dependencies and scripts
└── README.md                                  # This file
```

## ⚙️ Configuration

### Test Site
- **Target URL**: https://demo.prestashop.com/
- **Test Data**: Dynamically generated using `utils/data-generator.ts`
- **Fresh Data**: New customer information created for each test run

### Browser Support
- **Primary**: Chromium (Chrome) - Currently active
- **Available**: Firefox, Safari (commented out in config)
- **Cross-Device**: Desktop and Mobile device testing within browser

### Device Testing Approach
- **Device Switching**: Uses PrestaShop demo's built-in device selector buttons
- **Mobile Testing**: Clicks mobile device button to switch to mobile view
- **Desktop Testing**: Default desktop view (no switching required)
- **Responsive Testing**: Tests the same functionality across different device views

### Video Recording
- Videos are recorded for failed tests
- Videos saved in `test-results/` directory
- Screenshots taken on test failures

## 📊 Test Results

After running tests, you can find:
- **HTML Report**: `playwright-report/index.html`
- **Test Videos**: `test-results/` (for failed tests)
- **Screenshots**: `test-results/` (for failed tests)

## 🏗️ Architecture

This project uses a clean **Page Object Model (POM)** pattern for maintainable test code:

### Core Components:
- **Base Fixture** (`pom/base.ts`): Centralized test fixtures and page object initialization
- **HomePage** (`pom/home-page.ts`): Homepage navigation, product browsing, and device switching methods
  - `clickMobileDevice()`, `clickDesktopDevice()`, `verifyDeviceIsActive()`
- **ProductPage** (`pom/product-page.ts`): Product details viewing and cart addition functionality
- **CartPage** (`pom/cart-page.ts`): Cart management and checkout navigation
- **CheckoutPage** (`pom/checkout-page.ts`): Complete checkout process automation
- **DataGenerator** (`utils/data-generator.ts`): Dynamic customer data generation with realistic information

### Test Organization:
- **Test Suite** (`cart-functionality.spec.ts`): Complete cart functionality testing organized in three sections:
  - **REQUIRED**: Core functionality tests (multiple products, full checkout)
  - **CROSS-DEVICE**: Desktop and Mobile device testing with helper functions
  - **ADDITIONAL**: Supplementary tests (single product, quantity updates, removal)

### Test Helpers (`tests/helpers/cart-test-helpers.ts`):
- **setupDevice()**: Handles device switching between desktop and mobile views
- **addProductToCart()**: Reusable function for adding products to cart with network verification
- **setupCartNetworkInterceptor()**: Sets up network response monitoring for cart endpoints
- **verifyCartNetworkResponse()**: Validates successful cart network requests
- **devices**: Configuration array for cross-device testing

The architecture provides comprehensive test coverage with clean, maintainable code and cross-device testing capabilities.

## 🔧 Customization

### Adding New Tests
1. Create new test files in the `tests/` directory
2. Import the base fixture: `import { test, expect } from '../pom/base'`
3. Use available page objects: `homePage`, `productPage`, `cartPage`, `checkoutPage`

### Example Test Structure
```typescript
// Basic test
test('Your new test', async ({ page, homePage, productPage, cartPage }) => {
  // Add product to cart using helper function
  const productName = await addProductToCart(homePage, productPage);
  
  // Verify cart functionality
  await cartPage.proceedToCheckoutAndCartSummary();
  // Add your test logic here
});

// Cross-device test example
devices.forEach(({ name, type }) => {
  test(`Your test on ${name}`, async ({ homePage, productPage, cartPage }) => {
    // Setup device (mobile/desktop)
    await setupDevice(homePage, type);
    
    // Run your test logic
    const productName = await addProductToCart(homePage, productPage);
    // Add verification logic here
  });
});
```

### Modifying Test Data
- **Dynamic Data**: Customize `utils/data-generator.ts` for different customer profiles
- **Data Options**: Use `DataGenerator.generateCustomerWithOptions()` for specific scenarios
- **Base Configuration**: Update `playwright.config.ts` for environment settings

### Browser Configuration
Modify `playwright.config.ts` to:
- **Enable Additional Browsers**: Uncomment Firefox or Safari configurations
- **Add Device Viewports**: Configure mobile browser projects  
- **Adjust Settings**: Change video recording, timeouts, and retries

#### Enabling Multiple Browsers:
```typescript
// Uncomment in playwright.config.ts for multi-browser testing
{
  name: 'firefox',
  use: { ...devices['Desktop Firefox'] },
},
{
  name: 'webkit', 
  use: { ...devices['Desktop Safari'] },
}
```

## 🐛 Troubleshooting

### Common Issues

1. **Tests failing on first run**:
   - Ensure browsers are installed: `npm run install-browsers`
   - Check internet connection to access demo site

2. **Video recording not working**:
   - Videos only record for failed tests by default
   - Use `npm run test:record` for visible test execution

3. **Mobile tests failing**:
   - Mobile tests use the demo site's device switching feature
   - Some elements might behave differently in mobile view
   - Ensure device switching methods are working correctly

4. **Site changes**:
   - PrestaShop demo site may update periodically
   - Update selectors in page objects if elements change

### Debug Mode
```bash
npm run test:debug
```
This opens Playwright Inspector for step-by-step debugging.

## 📝 Test Execution Examples

### Complete Test Suite
```bash
# Run all tests (includes REQUIRED, CROSS-DEVICE, and ADDITIONAL test suites)
npm test

# Run all tests with browser visible
npm run test:headed
```

### Focused Testing
```bash
# Run cart functionality tests
npm run test:cart

# Run specific test suites
npx playwright test --grep "REQUIRED"      # Required functionality tests
npx playwright test --grep "CROSS-DEVICE"  # Cross-device tests (Desktop + Mobile)
npx playwright test --grep "ADDITIONAL"    # Additional functionality tests

# Run specific test by name
npx playwright test --grep "User can add single product to cart on Desktop"
npx playwright test --grep "User can complete checkout process on Mobile"
```

### Device-Specific Testing
```bash
# Run only mobile device tests (uses device switching)
npm run test:mobile

# Run only desktop tests  
npx playwright test --grep "Desktop"

# Run tests on current browser (Chromium)
npm run test:chromium
```

## 🎥 Video Recordings

The project is configured to record videos of test execution:
- Failed tests automatically generate video recordings
- Videos help with debugging and verification
- Use `npm run test:record` for slow-motion visible execution

## 📈 Continuous Integration

This project is CI-ready with:
- Retry mechanism for flaky tests
- Parallel execution support
- HTML report generation
- Video/screenshot capture on failures

## 🤝 Contributing

### Best Practices:
1. **Follow POM Pattern**: Use existing page object model structure
2. **Dynamic Data**: Use `DataGenerator` instead of static test data
3. **Clean Code**: No console.log statements or debug code in production tests
4. **Cross-Browser Testing**: Ensure tests work across all configured browsers

### Adding New Features:
1. **Page Objects**: Add new methods to appropriate page classes
2. **Test Data**: Extend `DataGenerator` for new data scenarios
3. **Test Coverage**: Add comprehensive test scenarios for new functionality

## 📞 Support

If you encounter issues:
1. Check the HTML test report for detailed error information
2. Review video recordings of failed tests
3. Use debug mode for step-by-step execution
4. Verify the PrestaShop demo site is accessible

---

**Note**: This test suite is designed for the PrestaShop demo environment. The demo site may reset periodically, which is expected behavior and doesn't affect test validity.