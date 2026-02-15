import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  readonly deliveryAddressSection: Locator;
  readonly billingAddressSection: Locator;
  readonly orderComment: Locator;
  readonly placeOrderButton: Locator;
  readonly cartItems: Locator;

  // Payment form
  readonly nameOnCard: Locator;
  readonly cardNumber: Locator;
  readonly cvc: Locator;
  readonly expiryMonth: Locator;
  readonly expiryYear: Locator;
  readonly payButton: Locator;

  // Order confirmation
  readonly orderPlacedHeader: Locator;
  readonly continueButton: Locator;
  readonly downloadInvoiceLink: Locator;

  constructor(page: Page) {
    super(page);
    this.deliveryAddressSection = page.locator('#address_delivery');
    this.billingAddressSection = page.locator('#address_invoice');
    this.orderComment = page.locator('textarea[name="message"]');
    this.placeOrderButton = page.getByRole('link', { name: 'Place Order' });
    this.cartItems = page.locator('#cart_info_table tbody tr');

    // Payment
    this.nameOnCard = page.locator('input[name="name_on_card"]');
    this.cardNumber = page.locator('input[name="card_number"]');
    this.cvc = page.locator('input[name="cvc"]');
    this.expiryMonth = page.locator('input[name="expiry_month"]');
    this.expiryYear = page.locator('input[name="expiry_year"]');
    this.payButton = page.locator('#submit');

    // Order confirmation
    this.orderPlacedHeader = page.getByText('Order Placed!');
    this.continueButton = page.getByRole('link', { name: 'Continue' });
    this.downloadInvoiceLink = page.getByRole('link', { name: 'Download Invoice' });
  }

  async navigate() {
    await this.page.goto('/checkout');
  }

  async fillPaymentAndConfirm(cardDetails = {
    name: 'Test User',
    number: '4111111111111111',
    cvc: '123',
    month: '12',
    year: String(new Date().getFullYear() + 3),
  }) {
    await this.nameOnCard.fill(cardDetails.name);
    await this.cardNumber.fill(cardDetails.number);
    await this.cvc.fill(cardDetails.cvc);
    await this.expiryMonth.fill(cardDetails.month);
    await this.expiryYear.fill(cardDetails.year);
    await this.payButton.click();
  }

  async getDeliveryAddressText(): Promise<string> {
    return (await this.deliveryAddressSection.textContent()) || '';
  }

  async getBillingAddressText(): Promise<string> {
    return (await this.billingAddressSection.textContent()) || '';
  }

  async placeOrder() {
    await this.placeOrderButton.click();
  }
}
