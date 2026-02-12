import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly emptyCartMessage: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly checkoutModalLoginLink: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.locator('#cart_info_table tbody tr');
    this.emptyCartMessage = page.getByText('Cart is empty!');
    this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    this.checkoutModalLoginLink = page.getByRole('link', { name: 'Register / Login' });
  }

  async navigate() {
    await this.page.goto('/view_cart');
  }

  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async getItemQuantity(rowIndex: number): Promise<string> {
    const row = this.cartItems.nth(rowIndex);
    const quantityCell = row.locator('.cart_quantity button');
    return (await quantityCell.textContent()) || '';
  }

  async getItemPrice(rowIndex: number): Promise<string> {
    const row = this.cartItems.nth(rowIndex);
    const priceCell = row.locator('.cart_price p');
    return (await priceCell.textContent()) || '';
  }

  async getItemTotal(rowIndex: number): Promise<string> {
    const row = this.cartItems.nth(rowIndex);
    const totalCell = row.locator('.cart_total_price');
    return (await totalCell.textContent()) || '';
  }

  async getItemName(rowIndex: number): Promise<string> {
    const row = this.cartItems.nth(rowIndex);
    const nameCell = row.locator('.cart_description h4 a');
    return (await nameCell.textContent()) || '';
  }

  async removeItem(rowIndex: number) {
    const row = this.cartItems.nth(rowIndex);
    await row.locator('td:last-child a').click();
  }

  async proceedToCheckout() {
    await this.proceedToCheckoutButton.click();
  }

  async clickModalLoginLink() {
    await this.checkoutModalLoginLink.click();
  }
}
