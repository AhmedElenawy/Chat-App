/**
 * hooks/useAuth.ts
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  login, register, logout, googleAuth,
  sendOtp, verifyOtp, activateAccount, resetPassword,
  getProfile, updateProfile,
} from '@/api/auth';
import { setTokens, getTokens, useAuthStore, signOut } from '@/store/authStore';
import { useConnectionStore } from '@/store/connectionStore';
import { wsManager } from '@/lib/wsManager';
import { queryClient, queryKeys } from '@/lib/queryClient';
import { database } from '@/db';
import type { OtpPurpose, Profile } from '@/types/api';

async function completeSignIn(access: string, refresh: string) {
  await setTokens(access, refresh);
  const profile = await getProfile();
  useAuthStore.getState().setAuth(profile);
  wsManager.connect();
  return profile;
}

export function useProfile() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: queryKeys.profile(),
    queryFn: getProfile,
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}

export function useLogin() {
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      login(email, password),
    onSuccess: ({ access, refresh }) => completeSignIn(access, refresh),
  });
}

export function useGoogleAuth() {
  return useMutation({
    mutationFn: (idToken: string) => googleAuth(idToken),
    onSuccess: ({ access, refresh }) => completeSignIn(access, refresh),
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (p: Parameters<typeof register>[0]) => register(p),
  });
}

export function useSendOtp() {
  return useMutation({
    mutationFn: ({ email, purpose }: { email: string; purpose: OtpPurpose }) =>
      sendOtp(email, purpose),
  });
}

export function useVerifyOtp() {
  return useMutation({
    mutationFn: ({ email, otp, purpose }: { email: string; otp: string; purpose: OtpPurpose }) =>
      verifyOtp(email, otp, purpose),
  });
}

export function useActivateAccount() {
  return useMutation({
    mutationFn: (otp_token: string) => activateAccount(otp_token),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ otp_token, password }: { otp_token: string; password: string }) =>
      resetPassword(otp_token, password),
  });
}

export function useLogout() {
  const router = useRouter();
  return useMutation({
    mutationFn: async () => {
      try {
        const { refresh } = await getTokens();
        if (refresh) await logout(refresh);
      } catch { /* ignore */ }
    },
    onSettled: async () => {
      wsManager.disconnect();
      useConnectionStore.getState().clearAll();
      queryClient.clear();
      try {
        await database.write(async () => {
          await database.unsafeResetDatabase();
        });
      } catch (e) {
        console.error('Failed to reset DB on logout', e);
      }
      await signOut();
      router.replace('/(auth)/login');
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: Parameters<typeof updateProfile>[0]) => updateProfile(p),
    onSuccess: (updated) => {
      qc.setQueryData<Profile>(queryKeys.profile(), updated);
      useAuthStore.getState().setAuth(updated);
    },
  });
}
