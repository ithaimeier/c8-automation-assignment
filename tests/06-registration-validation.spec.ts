import { test, expect } from './fixtures/test-fixtures';
import { AuthPage } from '../src/pages/AuthPage';

test.describe('Test 6: Registration Form Validations - Negative Cases [P2]', () => {
  let authPage: AuthPage;

  test.beforeEach(async ({ page }) => {
    authPage = new AuthPage(page);
    await authPage.navigate();
  });

  test('should show error when signing up with already registered email', async ({
    page,
    globalUser,
  }) => {
    // Use the global user's email which is already registered
    await authPage.startSignup('Duplicate User', globalUser.email);

    // Verify error message
    await expect(authPage.signupError).toBeVisible();
  });

  test('should not proceed with empty signup name field', async ({ page }) => {
    // Try to signup with empty name
    await authPage.signupEmail.fill('valid@email.com');
    await authPage.signupButton.click();

    // Should stay on the same page — the name field is required (HTML5 validation)
    await expect(authPage.signupHeader).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('should not proceed with invalid email format in signup', async ({ page }) => {
    await authPage.signupName.fill('Test User');
    await authPage.signupEmail.fill('invalid-email-format');
    await authPage.signupButton.click();

    // Should stay on the same page due to HTML5 email validation
    await expect(authPage.signupHeader).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('should not proceed with empty email in signup', async ({ page }) => {
    await authPage.signupName.fill('Test User');
    // Leave email empty
    await authPage.signupButton.click();

    // Should stay on the same page
    await expect(authPage.signupHeader).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});
