/**
 * types/navigation.ts
 *
 * Exhaustive route type map for Expo Router v3 (typed routes).
 * These types power typed `router.push()` / `router.replace()` calls
 * and Expo Router's `href` props.
 *
 * Auth stack  →  app/(auth)/*
 * App tabs    →  app/(tabs)/*
 * Modal stack →  app/room/*, app/friends/*, app/edit-profile
 */

// ── Auth stack ─────────────────────────────────────────────────────────────

export type AuthScreens =
  | '/(auth)/login'
  | '/(auth)/register'
  | '/(auth)/verify-otp'
  | '/(auth)/forgot-password'
  | '/(auth)/reset-password';

// ── App (tab) screens ──────────────────────────────────────────────────────

export type TabScreens =
  | '/(tabs)'           // → index (Chats)
  | '/(tabs)/friends'
  | '/(tabs)/profile';

// ── Modal / full-screen stack on top of tabs ───────────────────────────────

export type RoomScreens =
  | `/room/${number}`         // chat screen
  | '/room/create'            // create group
  | `/room/${number}/info`;   // room info / members

export type FriendScreens =
  | '/friends/add';

export type ProfileScreens =
  | '/edit-profile';

// ── Union — every routable href in the app ─────────────────────────────────

export type AppHref =
  | AuthScreens
  | TabScreens
  | RoomScreens
  | FriendScreens
  | ProfileScreens;

// ── Param maps for screens that receive route params ──────────────────────

export interface RoomParams {
  id: string; // numeric room id as string (expo-router always gives strings)
}

export interface VerifyOtpParams {
  email: string;
  purpose: 'account_activation' | 'password_reset';
}

export interface ResetPasswordParams {
  email: string;
}
