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

    await test.step('Add first product (Blue Top, Rs. 500) with quantity 1', async () => {
      await productDetailPage.navigate(1);
      await expect(productDetailPage.productName).toHaveText('Blue Top');
      await productDetailPage.setQuantity(1);
      await productDetailPage.addToCartAndContinue();
    });

    await test.step('Add second product (Men Tshirt, Rs. 400) with quantity 1', async () => {
      await productDetailPage.navigate(2);
      await expect(productDetailPage.productName).toHaveText('Men Tshirt');
      await productDetailPage.setQuantity(1);
      await productDetailPage.addToCartAndContinue();
    });

    await test.step('Add Blue Top again with quantity 2', async () => {
      await productDetailPage.navigate(1);
      await productDetailPage.setQuantity(2);
      await productDetailPage.addToCartAndViewCart();
    });

    await test.step('Verify cart has 2 rows with correct quantities', async () => {
      await expect(cartPage.cartItems).toHaveCount(2);

      const firstItemName = await cartPage.getItemName(0);
      expect(firstItemName).toBe('Blue Top');
      const firstItemQuantity = await cartPage.getItemQuantity(0);
      expect(firstItemQuantity).toBe('3');

      const secondItemName = await cartPage.getItemName(1);
      expect(secondItemName).toBe('Men Tshirt');
      const secondItemQuantity = await cartPage.getItemQuantity(1);
      expect(secondItemQuantity).toBe('1');
    });

    await test.step('Verify price totals', async () => {
      const firstItemTotal = await cartPage.getItemTotal(0);
      expect(firstItemTotal).toContain('1500'); // 500 * 3

      const secondItemTotal = await cartPage.getItemTotal(1);
      expect(secondItemTotal).toContain('400'); // 400 * 1
    });

    await test.step('Remove Men Tshirt and verify only Blue Top remains', async () => {
      await cartPage.removeItem(1);
      await expect(cartPage.cartItems).toHaveCount(1, { timeout: 10000 });

      const remainingItemName = await cartPage.getItemName(0);
      expect(remainingItemName).toBe('Blue Top');
    });
  });
});
