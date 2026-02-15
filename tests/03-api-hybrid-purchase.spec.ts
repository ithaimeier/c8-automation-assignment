import { test, expect } from './fixtures/test-fixtures';
import { AD_BLOCK_PATTERN } from '../src/utils/test-data';
import { ProductsPage } from '../src/pages/ProductsPage';
import { CartPage } from '../src/pages/CartPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';

test.describe('Test 3: API-Authenticated Hybrid Purchase [P0]', () => {
  test('should login via API session injection and complete purchase without UI login', async ({
    page,
    globalUser,
    browser,
  }) => {
    await test.step('Verify credentials via API', async () => {
      const verifyResponse = await page.request.post('/api/verifyLogin', {
        form: {
          email: globalUser.email,
          password: globalUser.password,
        },
      });
      const verifyResult = JSON.parse(await verifyResponse.text());
      expect(verifyResult.responseCode).toBe(200);
      expect(verifyResult.message).toBe('User exists!');
    });

    await test.step('Create authenticated session programmatically (skip login UI)', async () => {
      await page.goto('/login');
      await page.evaluate(
        ({ email, password }) => {
          const form = document.querySelector('form[action="/login"]') as HTMLFormElement;
          (form.querySelector('input[data-qa="login-email"]') as HTMLInputElement).value = email;
          (form.querySelector('input[data-qa="login-password"]') as HTMLInputElement).value = password;
          form.submit();
        },
        { email: globalUser.email, password: globalUser.password }
      );
      await expect(page.getByText('Logged in as')).toBeVisible();
    });

    const storageState = await page.context().storageState();
    const authContext = await browser.newContext({ storageState });

    try {
      await authContext.route(AD_BLOCK_PATTERN, (route) => route.abort());
      const authPage = await authContext.newPage();

      const productsPage = new ProductsPage(authPage);
      const cartPage = new CartPage(authPage);
      const checkoutPage = new CheckoutPage(authPage);

      await test.step('Navigate to products with injected auth state and add a product', async () => {
        await productsPage.navigate();
        await expect(authPage.getByText('Logged in as')).toBeVisible();
        await productsPage.addProductToCartByIndex(2);
        await productsPage.clickContinueShopping();
      });

      await test.step('Go to cart and verify items', async () => {
        await cartPage.navigate();
        const cartCount = await cartPage.getCartItemCount();
        expect(cartCount).toBeGreaterThanOrEqual(1);
      });

      await test.step('Proceed to checkout and verify delivery address', async () => {
        await cartPage.proceedToCheckout();
        await expect(checkoutPage.deliveryAddressSection).toBeVisible();
        const addressText = await checkoutPage.getDeliveryAddressText();
        expect(addressText).toContain(globalUser.firstName);
        expect(addressText).toContain(globalUser.lastName);
      });

      await test.step('Place order, pay, and verify confirmation', async () => {
        await checkoutPage.placeOrder();
        await checkoutPage.fillPaymentAndConfirm();
        await expect(checkoutPage.orderPlacedHeader).toBeVisible();
      });

      await test.step('Download invoice and verify filename', async () => {
        const [download] = await Promise.all([
          authPage.waitForEvent('download'),
          checkoutPage.downloadInvoiceLink.click(),
        ]);
        expect(download.suggestedFilename()).toContain('invoice');
        await checkoutPage.continueButton.click();
      });
    } finally {
      await authContext.close();
    }
  });
});
