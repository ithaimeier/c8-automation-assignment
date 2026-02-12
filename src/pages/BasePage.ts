import { Page, Locator } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly navHome: Locator;
  readonly navProducts: Locator;
  readonly navCart: Locator;
  readonly navSignupLogin: Locator;
  readonly navContactUs: Locator;
  readonly navLogout: Locator;
  readonly navDelete: Locator;
  readonly loggedInAs: Locator;

  constructor(page: Page) {
    this.page = page;
    this.navHome = page.getByRole('link', { name: ' Home' });
    this.navProducts = page.getByRole('link', { name: ' Products' });
    this.navCart = page.getByRole('link', { name: ' Cart' });
    this.navSignupLogin = page.getByRole('link', { name: ' Signup / Login' });
    this.navContactUs = page.getByRole('link', { name: ' Contact us' });
    this.navLogout = page.getByRole('link', { name: ' Logout' });
    this.navDelete = page.getByRole('link', { name: ' Delete Account' });
    this.loggedInAs = page.getByText('Logged in as');
  }

  async goToHome() {
    await this.navHome.click();
  }

  async goToProducts() {
    await this.navProducts.click();
  }

  async goToCart() {
    await this.navCart.click();
  }

  async goToSignupLogin() {
    await this.navSignupLogin.click();
  }

  async goToContactUs() {
    await this.navContactUs.click();
  }

  async logout() {
    await this.navLogout.click();
  }

  async deleteAccount() {
    await this.navDelete.click();
  }

  async isLoggedIn(): Promise<boolean> {
    return this.loggedInAs.isVisible();
  }
}
