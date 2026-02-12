import { test, expect } from './fixtures/test-fixtures';
import { AuthPage } from '../src/pages/AuthPage';

test.describe('Test 6: Registration Form Validations - Negative Cases [P2]', () => {
  test('should validate required fields, email format, and duplicate email on signup', async ({
    page,
    globalUser,
  }) => {
    const authPage = new AuthPage(page);
    await authPage.navigate();

    // Step 1: Empty name — should not proceed (HTML5 required validation)
    await authPage.signupEmail.fill('valid@email.com');
    await authPage.signupButton.click();
    await expect(authPage.signupHeader).toBeVisible();
    await expect(page).toHaveURL(/\/login/);

    // Step 2: Empty email — should not proceed
    await authPage.signupName.fill('Test User');
    await authPage.signupEmail.fill('');
    await authPage.signupButton.click();
    await expect(authPage.signupHeader).toBeVisible();
    await expect(page).toHaveURL(/\/login/);

    // Step 3: Invalid email format — should not proceed
    await authPage.signupName.fill('Test User');
    await authPage.signupEmail.fill('invalid-email-format');
    await authPage.signupButton.click();
    await expect(authPage.signupHeader).toBeVisible();
    await expect(page).toHaveURL(/\/login/);

    // Step 4: Duplicate email — should show server-side error
    await authPage.startSignup('Duplicate User', globalUser.email);
    await expect(authPage.signupError).toBeVisible();
  });
});
