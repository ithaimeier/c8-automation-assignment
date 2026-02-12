import { test, expect } from './fixtures/test-fixtures';
import { HomePage } from '../src/pages/HomePage';
import { CartPage } from '../src/pages/CartPage';
import { AuthPage } from '../src/pages/AuthPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';

test.describe('Test 2: Checkout with Login Gate [P0]', () => {
  test('should add items, hit checkout gate, login, and complete purchase', async ({
    page,
    globalUser,
  }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const authPage = new AuthPage(page);
    const checkoutPage = new CheckoutPage(page);

    // Step 1: Browse products and add items to cart
    await homePage.navigate();
    await homePage.addProductToCartByIndex(0);
    await homePage.clickContinueShopping();
    await homePage.addProductToCartByIndex(1);
    await homePage.clickContinueShopping();

    // Step 2: Go to cart and verify items
    await homePage.goToCart();
    await page.waitForLoadState('networkidle');
    await expect(cartPage.cartItems).toHaveCount(2);

    // Step 3: Proceed to checkout — expect the login gate popup
    await cartPage.proceedToCheckout();
    await expect(cartPage.checkoutModalLoginLink).toBeVisible({ timeout: 10000 });

    // Step 4: Click Register/Login from the popup
    await cartPage.clickModalLoginLink();

    // Step 5: Login with the global user
    await expect(authPage.loginHeader).toBeVisible();
    await authPage.login(globalUser.email, globalUser.password);

    // Step 6: Verify logged in
    await expect(authPage.loggedInAs).toBeVisible();

    // Step 7: Go back to cart and proceed to checkout (now logged in)
    await cartPage.navigate();
    await cartPage.proceedToCheckout();

    // Step 8: Verify we're on the checkout page with address details
    await expect(checkoutPage.deliveryAddressSection).toBeVisible();
    await expect(checkoutPage.billingAddressSection).toBeVisible();

    // Step 9: Add a comment and place the order
    await checkoutPage.orderComment.fill('Please deliver between 9 AM and 5 PM');
    await checkoutPage.placeOrder();

    // Step 10: Fill payment details and confirm
    await checkoutPage.fillPaymentAndConfirm();

    // Step 11: Verify order is placed
    await expect(checkoutPage.orderPlacedHeader).toBeVisible();
    await checkoutPage.continueButton.click();
  });
});
