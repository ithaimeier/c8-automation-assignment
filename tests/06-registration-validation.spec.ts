import { test, expect } from './fixtures/test-fixtures';
import { AuthPage } from '../src/pages/AuthPage';

test.describe('Test 6: Registration Form Validations - Negative Cases [P2]', () => {
  test('should validate required fields, email format, and duplicate email on signup', async ({
    page,
    globalUser,
  }) => {
    const authPage = new AuthPage(page);
    await authPage.navigate();

    await test.step('Submit with empty name — should not proceed (HTML5 validation)', async () => {
      await authPage.signupEmail.fill('valid@email.com');
      await authPage.signupButton.click();
      await expect(authPage.signupHeader).toBeVisible();
      await expect(page).toHaveURL(/\/login/);
    });

    await test.step('Submit with empty email — should not proceed', async () => {
      await authPage.signupName.fill('Test User');
      await authPage.signupEmail.fill('');
      await authPage.signupButton.click();
      await expect(authPage.signupHeader).toBeVisible();
      await expect(page).toHaveURL(/\/login/);
    });

    await test.step('Submit with invalid email format — should not proceed', async () => {
      await authPage.signupName.fill('Test User');
      await authPage.signupEmail.fill('invalid-email-format');
      await authPage.signupButton.click();
      await expect(authPage.signupHeader).toBeVisible();
      await expect(page).toHaveURL(/\/login/);
    });

    await test.step('Submit with duplicate email — should show server-side error', async () => {
      await authPage.startSignup('Duplicate User', globalUser.email);
      await expect(authPage.signupError).toBeVisible();
    });
  });
});
