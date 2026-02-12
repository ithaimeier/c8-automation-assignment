import { test, expect } from './fixtures/test-fixtures';
import { ContactPage } from '../src/pages/ContactPage';
import * as path from 'path';

test.describe('Test 7: Contact Form with File Upload [P2]', () => {
  test('should validate required fields, then submit successfully with file attachment', async ({
    page,
  }) => {
    const contactPage = new ContactPage(page);
    await contactPage.navigate();
    await expect(contactPage.getInTouchHeader).toBeVisible();

    // Step 1 (Negative): Try to submit with only the name field filled
    await contactPage.nameInput.fill('Test User');
    await contactPage.submitButton.click();

    // Should stay on the contact page — email is required (HTML5 validation)
    await expect(contactPage.getInTouchHeader).toBeVisible();
    await expect(contactPage.successMessage).not.toBeVisible();

    // Step 2 (Positive): Fill all fields and upload a file
    await contactPage.fillForm(
      'Test User',
      'testuser@example.com',
      'Test Subject - Automation',
      'This is an automated test message to verify the contact form works correctly.'
    );

    const fixturePath = path.resolve('tests/fixtures/sample-upload.txt');
    await contactPage.uploadFile(fixturePath);

    // Submit the form (handles the OK dialog automatically)
    await contactPage.submit();

    // Verify success message
    await expect(contactPage.successMessage).toBeVisible();
  });
});
