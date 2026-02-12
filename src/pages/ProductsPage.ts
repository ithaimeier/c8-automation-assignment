import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly allProductsHeader: Locator;
  readonly searchedProductsHeader: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.allProductsHeader = page.getByRole('heading', { name: 'All Products' });
    this.searchedProductsHeader = page.getByRole('heading', { name: 'Searched Products' });
    this.productCards = page.locator('.productinfo');
    this.productNames = page.locator('.productinfo p');
  }

  async navigate() {
    await this.page.goto('/products');
  }

  async searchProduct(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async addProductToCartByIndex(index: number) {
    const addToCartButtons = this.page.locator('.productinfo .add-to-cart');
    await addToCartButtons.nth(index).click();
  }

  async clickContinueShopping() {
    await this.page.getByRole('button', { name: 'Continue Shopping' }).click();
  }

  async clickViewCart() {
    await this.page.getByRole('link', { name: 'View Cart' }).click();
  }

  async getProductCount(): Promise<number> {
    return this.productCards.count();
  }

  async getProductNames(): Promise<string[]> {
    const names: string[] = [];
    const count = await this.productNames.count();
    for (let i = 0; i < count; i++) {
      const text = await this.productNames.nth(i).textContent();
      if (text) names.push(text.trim());
    }
    // Each product appears twice in the DOM (overlay + visible), deduplicate
    return [...new Set(names)];
  }

  async clickCategory(category: string, subCategory: string) {
    await this.page.getByRole('link', { name: ` ${category}` }).click();
    await this.page.getByRole('link', { name: subCategory }).click();
  }

  async clickBrand(brand: string) {
    await this.page.locator('.brands-name').getByRole('link', { name: brand }).click();
  }

  async viewProductDetail(index: number) {
    const viewLinks = this.page.locator('a[href^="/product_details/"]');
    await viewLinks.nth(index).click();
  }
}
