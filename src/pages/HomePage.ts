import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly featuredItems: Locator;
  readonly carousel: Locator;

  constructor(page: Page) {
    super(page);
    this.featuredItems = page.locator('.features_items .col-sm-4');
    this.carousel = page.locator('#slider-carousel');
  }

  async navigate() {
    await this.page.goto('/');
  }

  async addProductToCartByIndex(index: number) {
    const product = this.featuredItems.nth(index);
    await product.locator('.add-to-cart').first().click();
  }

  async clickContinueShopping() {
    await this.page.getByRole('button', { name: 'Continue Shopping' }).click();
  }

  async clickViewCart() {
    await this.page.getByRole('link', { name: 'View Cart' }).click();
  }
}
