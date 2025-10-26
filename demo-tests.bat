@echo off
echo 🛍️ PrestaShop Cart Functionality Test Suite
echo ===========================================
echo.

echo 📋 Available test commands:
echo.
echo 1. Run all cart tests:
echo    npm run test:cart
echo.
echo 2. Run tests with browser visible:
echo    npm run test:cart:headed
echo.
echo 3. Run mobile tests only:
echo    npm run test:mobile
echo.
echo 4. Run tests in debug mode:
echo    npm run test:debug
echo.
echo 5. View test report:
echo    npm run show-report
echo.

echo 🎯 Test Coverage:
echo - Add single product to cart
echo - Add multiple products to cart
echo - Update product quantities
echo - Remove products from cart
echo - Proceed to checkout
echo - Mobile cart functionality
echo - Cross-browser testing
echo.

echo 🎥 Video Recording:
echo - Videos recorded for failed tests
echo - Use 'npm run test:record' for slow-motion visible execution
echo.

echo Ready to run tests! Choose a command from above.
pause