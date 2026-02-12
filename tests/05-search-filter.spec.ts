import { test, expect } from './fixtures/test-fixtures';
import { ProductsPage } from '../src/pages/ProductsPage';

test.describe('Test 5: Product Search & Filter Refinement [P1]', () => {
  test('should search products, refine by category, and handle no-results search', async ({
    page,
  }) => {
    const productsPage = new ProductsPage(page);

    // Step 1: Navigate to products page
    await productsPage.navigate();
    await expect(productsPage.allProductsHeader).toBeVisible();

    // Step 2: Search for a term that returns multiple results
    await productsPage.searchProduct('Jeans');
    await expect(productsPage.searchedProductsHeader).toBeVisible();

    const searchResults = await productsPage.getProductNames();
    expect(searchResults.length).toBeGreaterThan(1);

    // Verify all results contain the search term
    for (const name of searchResults) {
      expect(name.toLowerCase()).toContain('jeans');
    }

    // Step 3: Refine by navigating to a specific category (Women > Tops)
    await productsPage.clickCategory('Women', 'Tops');

    // Verify the category header is shown
    await expect(page.getByRole('heading', { name: 'Women - Tops Products' })).toBeVisible();

    // Verify products are displayed
    const categoryProducts = await productsPage.getProductNames();
    expect(categoryProducts.length).toBeGreaterThan(0);

    // Step 4: Further refine by clicking a brand
    await productsPage.clickBrand('Polo');
    await expect(page.getByRole('heading', { name: 'Brand - Polo Products' })).toBeVisible();

    const brandProducts = await productsPage.getProductNames();
    expect(brandProducts.length).toBeGreaterThan(0);

    // Step 5: Search for a nonsense term that returns no results
    await productsPage.navigate();
    await productsPage.searchProduct('xyznonexistentproduct123');
    await expect(productsPage.searchedProductsHeader).toBeVisible();

    const noResults = await productsPage.getProductNames();
    expect(noResults.length).toBe(0);
  });
});
