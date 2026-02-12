import { APIRequestContext, request } from '@playwright/test';
import { UserData } from './test-data';

const API_URL = process.env.API_URL || 'https://automationexercise.com/api';

export async function createAccountViaAPI(
  requestContext: APIRequestContext,
  userData: UserData
): Promise<{ responseCode: number; message: string }> {
  const response = await requestContext.post(`${API_URL}/createAccount`, {
    form: {
      name: userData.name,
      email: userData.email,
      password: userData.password,
      title: userData.title,
      birth_date: userData.birthDay,
      birth_month: userData.birthMonth,
      birth_year: userData.birthYear,
      firstname: userData.firstName,
      lastname: userData.lastName,
      company: userData.company,
      address1: userData.address,
      address2: userData.address2,
      country: userData.country,
      zipcode: userData.zipcode,
      state: userData.state,
      city: userData.city,
      mobile_number: userData.mobileNumber,
    },
  });
  return JSON.parse(await response.text());
}

export async function deleteAccountViaAPI(
  requestContext: APIRequestContext,
  email: string,
  password: string
): Promise<{ responseCode: number; message: string }> {
  const response = await requestContext.delete(`${API_URL}/deleteAccount`, {
    form: { email, password },
  });
  return JSON.parse(await response.text());
}

export async function verifyLoginViaAPI(
  requestContext: APIRequestContext,
  email: string,
  password: string
): Promise<{ responseCode: number; message: string }> {
  const response = await requestContext.post(`${API_URL}/verifyLogin`, {
    form: { email, password },
  });
  return JSON.parse(await response.text());
}

export async function createAPIContext(): Promise<APIRequestContext> {
  return await request.newContext({
    baseURL: API_URL,
  });
}
