import { test, expect } from './fixtures/test-fixtures';
import { AuthPage } from '../src/pages/AuthPage';
import { generateUserData } from '../src/utils/test-data';

test.describe('Test 1: User Registration - Happy Path [P0]', () => {
  test('should register a new user via UI and verify account creation', async ({ page }) => {
    const authPage = new AuthPage(page);
    const userData = generateUserData();

    // Navigate to signup/login page
    await authPage.navigate();
    await expect(authPage.signupHeader).toBeVisible();

    // Start signup with name and email
    await authPage.startSignup(userData.name, userData.email);

    // Verify we're on the account information form
    await expect(authPage.accountInfoHeader).toBeVisible();

    // Fill in all account information fields
    await authPage.fillAccountInfo(userData);

    // Verify account was created successfully
    await expect(authPage.accountCreatedHeader).toBeVisible();
    await authPage.continueButton.click();

    // Verify user is logged in
    await expect(authPage.loggedInAs).toBeVisible();
    await expect(authPage.loggedInAs).toContainText(userData.name);

    // Clean up: delete the account
    await authPage.deleteAccount();
    await expect(page.getByText('Account Deleted!')).toBeVisible();
    await page.getByRole('link', { name: 'Continue' }).click();
  });
});
