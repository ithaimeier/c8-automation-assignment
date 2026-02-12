import { test, expect } from './fixtures/test-fixtures';
import { ContactPage } from '../src/pages/ContactPage';
import * as path from 'path';

test.describe('Test 7: Contact Form with File Upload [P2]', () => {
  let contactPage: ContactPage;

  test.beforeEach(async ({ page }) => {
    contactPage = new ContactPage(page);
    await contactPage.navigate();
  });

  test('should submit contact form with all fields and file attachment', async ({ page }) => {
    // Verify Get In Touch is visible
    await expect(contactPage.getInTouchHeader).toBeVisible();

    // Fill in all form fields
    await contactPage.fillForm(
      'Test User',
      'testuser@example.com',
      'Test Subject - Automation',
      'This is an automated test message to verify the contact form works correctly.'
    );

    // Upload a file
    const fixturePath = path.resolve('tests/fixtures/sample-upload.txt');
    await contactPage.uploadFile(fixturePath);

    // Submit the form (handles the OK dialog automatically)
    await contactPage.submit();

    // Verify success message
    await expect(contactPage.successMessage).toBeVisible();
  });

  test('should not submit contact form with missing required fields', async ({ page }) => {
    // Try to submit with only the name field filled
    await contactPage.nameInput.fill('Test User');

    // Submit — the form uses HTML5 validation for email
    await contactPage.submitButton.click();

    // Verify we're still on the contact page (form didn't submit)
    await expect(contactPage.getInTouchHeader).toBeVisible();
    // The success message should NOT be visible
    await expect(contactPage.successMessage).not.toBeVisible();
  });
});
