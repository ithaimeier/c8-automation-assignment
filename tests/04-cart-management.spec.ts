import { test, expect } from './fixtures/test-fixtures';
import { ProductDetailPage } from '../src/pages/ProductDetailPage';
import { CartPage } from '../src/pages/CartPage';
import { HomePage } from '../src/pages/HomePage';

test.describe('Test 4: Cart State Management [P1]', () => {
  test('should manage cart items: add, add same item twice, verify quantities, remove, verify totals', async ({
    page,
  }) => {
    const productDetailPage = new ProductDetailPage(page);
    const cartPage = new CartPage(page);
    const homePage = new HomePage(page);

    // Step 1: Add first product (product 1 - Blue Top, Rs. 500)
    await productDetailPage.navigate(1);
    await expect(productDetailPage.productName).toHaveText('Blue Top');
    await productDetailPage.setQuantity(1);
    await productDetailPage.addToCartAndContinue();

    // Step 2: Add second product (product 2 - Men Tshirt, Rs. 400)
    await productDetailPage.navigate(2);
    await expect(productDetailPage.productName).toHaveText('Men Tshirt');
    await productDetailPage.setQuantity(1);
    await productDetailPage.addToCartAndContinue();

    // Step 3: Add the SAME first product again with quantity 2
    await productDetailPage.navigate(1);
    await productDetailPage.setQuantity(2);
    await productDetailPage.addToCartAndViewCart();

    // Step 4: Verify cart has 2 rows (Blue Top and Men Tshirt)
    // Blue Top should have quantity 3 (1 + 2)
    await expect(cartPage.cartItems).toHaveCount(2);

    // Verify first item (Blue Top)
    const firstItemName = await cartPage.getItemName(0);
    expect(firstItemName).toBe('Blue Top');
    const firstItemQuantity = await cartPage.getItemQuantity(0);
    expect(firstItemQuantity).toBe('3');

    // Verify second item (Men Tshirt)
    const secondItemName = await cartPage.getItemName(1);
    expect(secondItemName).toBe('Men Tshirt');
    const secondItemQuantity = await cartPage.getItemQuantity(1);
    expect(secondItemQuantity).toBe('1');

    // Step 5: Verify price totals
    const firstItemTotal = await cartPage.getItemTotal(0);
    expect(firstItemTotal).toContain('1500'); // 500 * 3

    const secondItemTotal = await cartPage.getItemTotal(1);
    expect(secondItemTotal).toContain('400'); // 400 * 1

    // Step 6: Remove the second item (Men Tshirt)
    await cartPage.removeItem(1);

    // Wait for the item to be removed (AJAX removal may take a moment)
    await expect(cartPage.cartItems).toHaveCount(1, { timeout: 10000 });

    // Verify only Blue Top remains
    const remainingItemName = await cartPage.getItemName(0);
    expect(remainingItemName).toBe('Blue Top');
  });
});
