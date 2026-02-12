import { test as base } from '@playwright/test';
import { UserData, GLOBAL_USER_FILE } from '../../src/utils/test-data';
import * as fs from 'fs';
import * as path from 'path';

type TestFixtures = {
  globalUser: UserData;
};

export const test = base.extend<TestFixtures>({
  globalUser: async ({}, use) => {
    const filePath = path.resolve(GLOBAL_USER_FILE);
    const userData: UserData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    await use(userData);
  },

  // Block ad iframes and scripts that overlay the page and interfere with tests
  page: async ({ page }, use) => {
    await page.route(
      /doubleclick\.net|googlesyndication\.com|adservice\.google|googleads/,
      (route) => route.abort()
    );
    await use(page);
  },
});

export { expect } from '@playwright/test';
