import { request } from '@playwright/test';
import { createAccountViaAPI, deleteAccountViaAPI } from './utils/api-helpers';
import { generateUserData, GLOBAL_USER_FILE } from './utils/test-data';
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';

dotenv.config();

async function globalSetup() {
  const userData = generateUserData({ name: 'Global Test User' });
  const apiContext = await request.newContext();

  // Ensure user doesn't already exist by attempting to delete first
  await deleteAccountViaAPI(apiContext, userData.email, userData.password);

  // Create the global test user
  const createResult = await createAccountViaAPI(apiContext, userData);
  if (createResult.responseCode !== 201) {
    throw new Error(`Failed to create global test user: ${createResult.message}`);
  }

  // Store user data for tests to consume
  const filePath = path.resolve(GLOBAL_USER_FILE);
  fs.writeFileSync(filePath, JSON.stringify(userData, null, 2));
  console.log(`Global test user created: ${userData.email}`);

  await apiContext.dispose();
}

export default globalSetup;
