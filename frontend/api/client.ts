/**
 * api/client.ts
 * Single Axios instance with JWT access/refresh interceptors.
 */
import axios from 'axios';
import { ENV } from '@/constants/env';
import { getTokens, setTokens, signOut } from '@/store/authStore';

const client = axios.create({
  baseURL: ENV.API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

// ── Request interceptor — attach access token ─────────────────────────────────
client.interceptors.request.use(async (config) => {
  const { access } = await getTokens();
  if (access) config.headers.Authorization = `Bearer ${access}`;
  return config;
});

// ── Response interceptor — handle 401 with token refresh ─────────────────────
let isRefreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    original._retry = true;

    if (isRefreshing) {
      // Wait for the pending refresh to complete
      return new Promise((resolve, reject) => {
        refreshQueue.push((newToken) => {
          original.headers.Authorization = `Bearer ${newToken}`;
          resolve(client(original));
        });
      });
    }

    isRefreshing = true;

    try {
      const { refresh } = await getTokens();
      if (!refresh) throw new Error('No refresh token');

      // POST /auth/token/refresh/
      const { data } = await axios.post(`${ENV.API_URL}/auth/token/refresh/`, { refresh });
      const newAccess: string = data.access;

      await setTokens(newAccess, refresh);

      // Drain the queue
      refreshQueue.forEach((cb) => cb(newAccess));
      refreshQueue = [];

      original.headers.Authorization = `Bearer ${newAccess}`;
      return client(original);
    } catch {
      refreshQueue = [];
      await signOut();
      return Promise.reject(error);
    } finally {
      isRefreshing = false;
    }
  }
);

export default client;
