/**
 * store/authStore.ts
 * Single source of truth for authentication.
 *
 * - Tokens: expo-secure-store (encrypted, survives app restarts)
 * - User state: MMKV via Zustand persist (fast sync reads)
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import type { Profile } from '@/types/api';

// ── Secure token keys ─────────────────────────────────────────────────────────
const TOKEN_KEYS = { ACCESS: 'auth.access', REFRESH: 'auth.refresh' } as const;

// ── Token helpers (used by api/client.ts and hooks) ───────────────────────────
export async function getTokens() {
  const [access, refresh] = await Promise.all([
    SecureStore.getItemAsync(TOKEN_KEYS.ACCESS),
    SecureStore.getItemAsync(TOKEN_KEYS.REFRESH),
  ]);
  return { access: access ?? null, refresh: refresh ?? null };
}

export async function setTokens(access: string, refresh: string) {
  await Promise.all([
    SecureStore.setItemAsync(TOKEN_KEYS.ACCESS, access),
    SecureStore.setItemAsync(TOKEN_KEYS.REFRESH, refresh),
  ]);
}

export async function clearTokens() {
  await Promise.all([
    SecureStore.deleteItemAsync(TOKEN_KEYS.ACCESS),
    SecureStore.deleteItemAsync(TOKEN_KEYS.REFRESH),
  ]);
}

import AsyncStorage from '@react-native-async-storage/async-storage';

// ── AsyncStorage adapter for Zustand persist ──────────────────────────────────
const asyncStorage = createJSONStorage(() => AsyncStorage);


// ── Store ─────────────────────────────────────────────────────────────────────
interface AuthState {
  currentUser: Profile | null;
  isAuthenticated: boolean;
  setAuth: (user: Profile) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,
      isAuthenticated: false,
      setAuth: (user) => set({ currentUser: user, isAuthenticated: true }),
      clearAuth: () => set({ currentUser: null, isAuthenticated: false }),
    }),
    { name: 'auth-state', storage: asyncStorage }
  )
);

/** Full sign-out: clears tokens + Zustand state */
export async function signOut() {
  await clearTokens();
  useAuthStore.getState().clearAuth();
}
