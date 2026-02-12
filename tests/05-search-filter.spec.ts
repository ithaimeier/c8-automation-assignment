import { test, expect } from './fixtures/test-fixtures';
import { ProductsPage } from '../src/pages/ProductsPage';

test.describe('Test 5: Product Search & Filter Refinement [P1]', () => {
  test('should search products, refine by category, and handle no-results search', async ({
    page,
  }) => {
    const productsPage = new ProductsPage(page);

    await test.step('Navigate to products page', async () => {
      await productsPage.navigate();
      await expect(productsPage.allProductsHeader).toBeVisible();
    });

    await test.step('Search for "Jeans" and verify matching results', async () => {
      await productsPage.searchProduct('Jeans');
      await expect(productsPage.searchedProductsHeader).toBeVisible();

      const searchResults = await productsPage.getProductNames();
      expect(searchResults.length).toBeGreaterThan(1);

      for (const name of searchResults) {
        expect(name.toLowerCase()).toContain('jeans');
      }
    });

    await test.step('Refine by category: Women > Tops', async () => {
      await productsPage.clickCategory('Women', 'Tops');
      await expect(page.getByRole('heading', { name: 'Women - Tops Products' })).toBeVisible();

      const categoryProducts = await productsPage.getProductNames();
      expect(categoryProducts.length).toBeGreaterThan(0);
    });

    await test.step('Refine by brand: Polo', async () => {
      await productsPage.clickBrand('Polo');
      await expect(page.getByRole('heading', { name: 'Brand - Polo Products' })).toBeVisible();

      const brandProducts = await productsPage.getProductNames();
      expect(brandProducts.length).toBeGreaterThan(0);
    });

    await test.step('Search for nonsense term and verify 0 results', async () => {
      await productsPage.navigate();
      await productsPage.searchProduct('xyznonexistentproduct123');
      await expect(productsPage.searchedProductsHeader).toBeVisible();

      const noResults = await productsPage.getProductNames();
      expect(noResults.length).toBe(0);
    });
  });
});
