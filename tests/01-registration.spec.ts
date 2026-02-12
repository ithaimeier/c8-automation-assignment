import { test, expect } from './fixtures/test-fixtures';
import { AuthPage } from '../src/pages/AuthPage';
import { generateUserData } from '../src/utils/test-data';

test.describe('Test 1: User Registration - Happy Path [P0]', () => {
  test('should register a new user via UI and verify account creation', async ({ page }) => {
    const authPage = new AuthPage(page);
    const userData = generateUserData();

    await test.step('Navigate to signup/login page', async () => {
      await authPage.navigate();
      await expect(authPage.signupHeader).toBeVisible();
    });

    await test.step('Start signup with name and email', async () => {
      await authPage.startSignup(userData.name, userData.email);
      await expect(authPage.accountInfoHeader).toBeVisible();
    });

    await test.step('Fill in all account information fields', async () => {
      await authPage.fillAccountInfo(userData);
    });

    await test.step('Verify account was created successfully', async () => {
      await expect(authPage.accountCreatedHeader).toBeVisible();
      await authPage.continueButton.click();
    });

    await test.step('Verify user is logged in', async () => {
      await expect(authPage.loggedInAs).toBeVisible();
      await expect(authPage.loggedInAs).toContainText(userData.name);
    });

    await test.step('Delete the account and verify deletion', async () => {
      await authPage.deleteAccount();
      await expect(page.getByText('Account Deleted!')).toBeVisible();
      await page.getByRole('link', { name: 'Continue' }).click();
    });
  });
});
