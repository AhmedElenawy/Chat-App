/**
 * constants/env.ts
 * All environment values in one place.
 * BASE_URL = your Mac's LAN IP (from backend settings.py ALLOWED_HOSTS)
 */
const BASE_URL = process.env.EXPO_PUBLIC_BASE_URL ?? 'http://192.168.1.13:8000';

export const ENV = {
  BASE_URL,
  API_URL: BASE_URL,                          // HTTP API base
  WS_URL: BASE_URL.replace(/^http/, 'ws'),    // ws://192.168.1.4:8000
  WS_PATH: '/ws/user/connection/',            // from chat/routing.py
  GOOGLE_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? '',
} as const;

export const getFullImageUrl = (url?: string | null): string | undefined => {
  if (!url) return undefined;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('file://') || url.startsWith('data:')) {
    return url;
  }
  const baseUrl = ENV.BASE_URL.replace(/\/$/, '');
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${baseUrl}${path}`;
};
