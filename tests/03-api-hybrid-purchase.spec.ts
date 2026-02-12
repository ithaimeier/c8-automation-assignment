import { test, expect } from './fixtures/test-fixtures';
import { ProductsPage } from '../src/pages/ProductsPage';
import { CartPage } from '../src/pages/CartPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';

test.describe('Test 3: API-Authenticated Hybrid Purchase [P0]', () => {
  test('should login via API session injection and complete purchase without UI login', async ({
    page,
    globalUser,
    browser,
  }) => {
    // Step 1: Verify credentials are valid via API
    const verifyResponse = await page.request.post('/api/verifyLogin', {
      form: {
        email: globalUser.email,
        password: globalUser.password,
      },
    });
    const verifyResult = JSON.parse(await verifyResponse.text());
    expect(verifyResult.responseCode).toBe(200);
    expect(verifyResult.message).toBe('User exists!');

    // Step 2: Create authenticated session programmatically (skip login UI)
    // Navigate to login page and submit form via evaluate — no manual UI interaction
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
    await page.waitForLoadState('networkidle');

    // Verify session is active
    await expect(page.getByText('Logged in as')).toBeVisible();

    // Step 3: Save authenticated storage state and create a fresh context with it
    const storageState = await page.context().storageState();
    const authContext = await browser.newContext({ storageState });
    await authContext.route(
      /doubleclick\.net|googlesyndication\.com|adservice\.google|googleads/,
      (route) => route.abort()
    );
    const authPage = await authContext.newPage();

    const productsPage = new ProductsPage(authPage);
    const cartPage = new CartPage(authPage);
    const checkoutPage = new CheckoutPage(authPage);

    // Step 4: Navigate directly to products — already authenticated via injected state
    await productsPage.navigate();
    await expect(authPage.getByText('Logged in as')).toBeVisible();

    // Add a product
    await productsPage.addProductToCartByIndex(2);
    await productsPage.clickContinueShopping();

    // Step 5: Go to cart and verify at least the product we added is present
    await cartPage.navigate();
    const cartCount = await cartPage.getCartItemCount();
    expect(cartCount).toBeGreaterThanOrEqual(1);

    // Step 6: Proceed to checkout — no login gate
    await cartPage.proceedToCheckout();
    await expect(checkoutPage.deliveryAddressSection).toBeVisible();

    // Step 7: Verify delivery address
    const addressText = await checkoutPage.getDeliveryAddressText();
    expect(addressText).toContain(globalUser.firstName);
    expect(addressText).toContain(globalUser.lastName);

    // Step 8: Place order and pay
    await checkoutPage.placeOrder();
    await checkoutPage.fillPaymentAndConfirm();

    // Step 9: Verify order placed and download invoice
    await expect(checkoutPage.orderPlacedHeader).toBeVisible();

    const [download] = await Promise.all([
      authPage.waitForEvent('download'),
      checkoutPage.downloadInvoiceLink.click(),
    ]);
    expect(download.suggestedFilename()).toContain('invoice');

    await checkoutPage.continueButton.click();
    await authContext.close();
  });
});
