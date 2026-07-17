/**
 * api/auth.ts — matches authentication/views.py exactly
 */
import client from './client';
import type {
  TokenPair, GoogleAuthResponse, RegisterResponse, OtpPurpose, Profile,
} from '@/types/api';

/** POST /auth/token/  — LoginSerializer.username_field = 'email' */
export async function login(email: string, password: string): Promise<TokenPair> {
  const { data } = await client.post<TokenPair>('/auth/token/', { email, password });
  return data;
}

/** POST /users/register/ — multipart (image optional) */
export async function register(payload: {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  description?: string;
  phone_number?: string;
  image?: { uri: string; name: string; type: string };
}): Promise<RegisterResponse> {
  const form = new FormData();
  form.append('email', payload.email);
  form.append('password', payload.password);
  if (payload.first_name) form.append('first_name', payload.first_name);
  if (payload.last_name)  form.append('last_name', payload.last_name);
  if (payload.description) form.append('description', payload.description);
  if (payload.phone_number) form.append('phone_number', payload.phone_number);
  if (payload.image) form.append('image', payload.image as any);

  const { data } = await client.post<RegisterResponse>('/users/register/', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/** POST /auth/logout/ */
export async function logout(refresh: string): Promise<void> {
  await client.post('/auth/logout/', { refresh });
}

/** POST /auth/google/ */
export async function googleAuth(idToken: string): Promise<GoogleAuthResponse> {
  const { data } = await client.post<GoogleAuthResponse>('/auth/google/', { token: idToken });
  return data;
}

/**
 * POST /auth/otp/
 * purpose: 'account_activation' | 'password_reset'
 */
export async function sendOtp(email: string, purpose: OtpPurpose): Promise<void> {
  await client.post('/auth/otp/', { email, purpose });
}

/** POST /auth/otp/verify/ → returns otp_token */
export async function verifyOtp(
  email: string, otp: string, purpose: OtpPurpose
): Promise<string> {
  const { data } = await client.post<{ otp_token: string }>('/auth/otp/verify/', {
    email, otp, purpose,
  });
  return data.otp_token;
}

/** POST /auth/accounts/activate/ */
export async function activateAccount(otp_token: string): Promise<void> {
  await client.post('/auth/accounts/activate/', { otp_token });
}

/** POST /auth/passwords/reset/ — password validated server-side via Django validators */
export async function resetPassword(otp_token: string, password: string): Promise<void> {
  await client.post('/auth/passwords/reset/', { otp_token, password });
}

/** GET /users/me/ */
export async function getProfile(): Promise<Profile> {
  const { data } = await client.get<Profile>('/users/me/');
  return data;
}

/**
 * PATCH /users/me/ — ProfileSerializer fields: id, first_name, last_name, description, image, phone_number
 * Uses multipart because image is a file field.
 */
export async function updateProfile(payload: {
  first_name?: string;
  last_name?: string;
  description?: string;
  phone_number?: string;
  image?: { uri: string; name: string; type: string };
}): Promise<Profile> {
  const form = new FormData();
  if (payload.first_name !== undefined) form.append('first_name', payload.first_name);
  if (payload.last_name !== undefined)  form.append('last_name', payload.last_name);
  if (payload.description !== undefined) form.append('description', payload.description);
  if (payload.phone_number !== undefined) form.append('phone_number', payload.phone_number);
  if (payload.image) form.append('image', payload.image as any);

  const { data } = await client.patch<Profile>('/users/me/', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}
