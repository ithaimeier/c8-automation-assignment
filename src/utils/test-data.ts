export function generateUniqueEmail(prefix = 'testuser'): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${timestamp}_${random}@test.com`;
}

export function generateUserData(overrides: Partial<UserData> = {}): UserData {
  const uniqueId = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  return {
    name: `Test User ${uniqueId}`,
    email: `testuser_${uniqueId}@test.com`,
    password: 'Test@1234',
    title: 'Mr',
    birthDay: '15',
    birthMonth: '6',
    birthYear: '1990',
    firstName: 'Test',
    lastName: 'User',
    company: 'Test Company',
    address: '123 Test Street',
    address2: 'Apt 4B',
    country: 'United States',
    state: 'California',
    city: 'Los Angeles',
    zipcode: '90001',
    mobileNumber: '1234567890',
    ...overrides,
  };
}

export interface UserData {
  name: string;
  email: string;
  password: string;
  title: string;
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  firstName: string;
  lastName: string;
  company: string;
  address: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

export const GLOBAL_USER_FILE = '.global-test-user.json';

/** Regex pattern to block ad-related requests that overlay the page and interfere with tests */
export const AD_BLOCK_PATTERN = /doubleclick\.net|googlesyndication\.com|adservice\.google|googleads/;
