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

    await test.step('Browse products and add 2 items to cart', async () => {
      await homePage.navigate();
      await homePage.addProductToCartByIndex(0);
      await homePage.clickContinueShopping();
      await homePage.addProductToCartByIndex(1);
      await homePage.clickContinueShopping();
    });

    await test.step('Go to cart and verify 2 items', async () => {
      await homePage.goToCart();
      await page.waitForLoadState('networkidle');
      await expect(cartPage.cartItems).toHaveCount(2);
    });

    await test.step('Proceed to checkout and verify login gate popup', async () => {
      await cartPage.proceedToCheckout();
      await expect(cartPage.checkoutModalLoginLink).toBeVisible({ timeout: 10000 });
    });

    await test.step('Click Register/Login from the popup', async () => {
      await cartPage.clickModalLoginLink();
    });

    await test.step('Login with the global user', async () => {
      await expect(authPage.loginHeader).toBeVisible();
      await authPage.login(globalUser.email, globalUser.password);
      await expect(authPage.loggedInAs).toBeVisible();
    });

    await test.step('Go back to cart and proceed to checkout', async () => {
      await cartPage.navigate();
      await cartPage.proceedToCheckout();
    });

    await test.step('Verify checkout page with address details', async () => {
      await expect(checkoutPage.deliveryAddressSection).toBeVisible();
      await expect(checkoutPage.billingAddressSection).toBeVisible();
    });

    await test.step('Add a comment and place the order', async () => {
      await checkoutPage.orderComment.fill('Please deliver between 9 AM and 5 PM');
      await checkoutPage.placeOrder();
    });

    await test.step('Fill payment details and confirm order', async () => {
      await checkoutPage.fillPaymentAndConfirm();
      await expect(checkoutPage.orderPlacedHeader).toBeVisible();
      await checkoutPage.continueButton.click();
    });
  });
});
