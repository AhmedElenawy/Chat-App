import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, typography } from '@/constants/theme';

/**
 * Auth stack layout.
 *
 * All auth screens are headerless by default — each screen manages its own
 * back/close navigation with a Pressable that meets the 44dp hitMin target.
 *
 * Individual screens that need a header (e.g. verify-otp, reset-password)
 * can opt in with `<Stack.Screen options={{ headerShown: true }} />` inside
 * the screen component via `useNavigation` or the `<Stack.Screen>` local override.
 */
export default function AuthLayout() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom']}>
      <Stack
        screenOptions={{
          headerShown: false,
          // Dark canvas background — prevents white flash during screen transitions
          contentStyle: { backgroundColor: colors.canvas },
          // Consistent header style for any screen that opts in to showing it
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: typography.headingMd,
          headerShadowVisible: false,
          // Slide from right on iOS for auth modals; system default on Android
          animation: 'slide_from_right',
        }}
      >
        {/* Login — entry point, no back button */}
        <Stack.Screen
          name="login"
          options={{
            headerShown: false,
            animation: 'fade',
          }}
        />

        {/* Register — slide from right */}
        <Stack.Screen
          name="register"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />

        {/* OTP verification — typically pushed from register or forgot-password */}
        <Stack.Screen
          name="verify-otp"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />

        {/* Forgot password — pushed from login */}
        <Stack.Screen
          name="forgot-password"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />

        {/* Reset password — pushed from verify-otp (password_reset flow) */}
        <Stack.Screen
          name="reset-password"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />
      </Stack>
    </SafeAreaView>
  );
}
