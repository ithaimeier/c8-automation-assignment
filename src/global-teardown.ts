import { request } from '@playwright/test';
import { deleteAccountViaAPI } from './utils/api-helpers';
import { GLOBAL_USER_FILE } from './utils/test-data';
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';

dotenv.config();

async function globalTeardown() {
  const filePath = path.resolve(GLOBAL_USER_FILE);

  if (!fs.existsSync(filePath)) {
    console.log('No global test user file found — skipping teardown.');
    return;
  }

  const userData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  const apiContext = await request.newContext();

  const deleteResult = await deleteAccountViaAPI(apiContext, userData.email, userData.password);
  console.log(`Global test user cleanup: ${deleteResult.message}`);

  await apiContext.dispose();
  fs.unlinkSync(filePath);
}

export default globalTeardown;
