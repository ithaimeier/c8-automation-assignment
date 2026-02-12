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

    await test.step('Submit with only name filled — should stay on page (HTML5 validation)', async () => {
      await contactPage.nameInput.fill('Test User');
      await contactPage.submitButton.click();
      await expect(contactPage.getInTouchHeader).toBeVisible();
      await expect(contactPage.successMessage).not.toBeVisible();
    });

    await test.step('Fill all fields, upload file, and submit successfully', async () => {
      await contactPage.fillForm(
        'Test User',
        'testuser@example.com',
        'Test Subject - Automation',
        'This is an automated test message to verify the contact form works correctly.'
      );

      const fixturePath = path.resolve('tests/fixtures/sample-upload.txt');
      await contactPage.uploadFile(fixturePath);
      await contactPage.submit();

      await expect(contactPage.successMessage).toBeVisible();
    });
  });
});
