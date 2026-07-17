
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, LogBox } from 'react-native';

LogBox.ignoreLogs([
  /This method is deprecated \(as well as all React Native Firebase namespaced API\)/,
]);
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import DatabaseProvider from '@nozbe/watermelondb/react/DatabaseProvider';
import { database } from '@/db';

// ── Inter (all 4 weights — MUST all be loaded at startup, not lazily) ──────
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
// ── Space Mono (for phone numbers and debug views only) ────────────────────
import { SpaceMono_400Regular } from '@expo-google-fonts/space-mono';

import messaging from '@react-native-firebase/messaging';

import { useAuthStore, getTokens, clearTokens } from '@/store/authStore';
import { useConnectionStore } from '@/store/connectionStore';
import { wsManager } from '@/lib/wsManager';
import { fcmApi } from '@/api/fcm';
import { getProfile } from '@/api/auth';
import { syncApi } from '@/api/sync';
import { queryClient } from '@/lib/queryClient';
import { colors, typography } from '@/constants/theme';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { NotificationBanner } from '@/components/ui/NotificationBanner';

const DBProvider = DatabaseProvider as any;

try {
  messaging().setBackgroundMessageHandler(async () => {});
} catch {
  // Firebase not configured (simulator / web) — safe to ignore
}
SplashScreen.preventAutoHideAsync().catch(() => {});

// ── Auth gate ──────────────────────────────────────────────────────────────
function AuthGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, setAuth, clearAuth } = useAuthStore();
  const [restoring, setRestoring] = useState(true);
  const [pendingRoute, setPendingRoute] = useState<string | null>(null);
  const router = useRouter();
  const segments = useSegments();

  usePushNotifications({
    onNavigateToRoom: (roomId) => {
      setPendingRoute(`/room/${roomId}`);
    }
  });

  useEffect(() => {
    if (!restoring && isAuthenticated && pendingRoute) {
      router.push(pendingRoute as any);
      setPendingRoute(null);
    }
  }, [restoring, isAuthenticated, pendingRoute]);

  // Restore session on cold launch
  useEffect(() => {
    (async () => {
      try {
        const { access } = await getTokens();
        if (access) {
          const profile = await getProfile();
          setAuth(profile);
        } else {
          clearAuth();
        }
      } catch {
        await clearTokens();
        clearAuth();
      } finally {
        setRestoring(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Route guard — fires whenever auth state or segments change
  useEffect(() => {
    if (restoring) return;
    const inAuth = segments[0] === '(auth)';

    let unsubscribeFCM: (() => void) | undefined;

    if (isAuthenticated) {
      wsManager.connect();
      fcmApi.registerToken().catch(() => {
        /* ignore FCM errors silently — non-blocking */
      });

      unsubscribeFCM = messaging().onTokenRefresh(() => {
        fcmApi.registerToken().catch(() => {});
      });

      if (inAuth) router.replace('/(tabs)');
    } else {
      wsManager.disconnect();
      useConnectionStore.getState().clearAll();
      queryClient.clear();
      if (!inAuth) router.replace('/(auth)/login');
    }

    return () => {
      if (unsubscribeFCM) unsubscribeFCM();
    };
  }, [isAuthenticated, restoring, segments, router]);

  if (restoring) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      {children}
      <NotificationBanner 
        onNotificationTap={async (data) => {
          if (data.room_id) {
            try {
              await syncApi.pull();
            } catch (e) {
              console.error('[FCM] Pre-navigation sync failed', e);
            }
            router.push(`/room/${data.room_id}`);
          }
        }} 
      />
    </>
  );
}

import { GestureHandlerRootView } from 'react-native-gesture-handler';

// ── Root layout ────────────────────────────────────────────────────────────
export default function RootLayout() {
  // Load ALL Inter weights + Space Mono at startup.
  // Do not lazy-load — causes Flash of Unstyled Text (FOUT) mid-session.
  // Design ref: design.md §Typography — "Load all four at app startup via useFonts"
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    SpaceMono_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, fontError]);

  // Block render until fonts are ready — avoids FOUT
  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <DBProvider database={database}>
        <QueryClientProvider client={queryClient}>
        <AuthGate>
          <Stack
            screenOptions={{
              // All headers use the surface color (one step above canvas)
              headerStyle: { backgroundColor: colors.surface },
              headerTintColor: colors.textPrimary,
              headerShadowVisible: false,
              headerBackTitleVisible: false,
              headerBackTitle: '',
              // Match the dark canvas background between screen transitions
              contentStyle: { backgroundColor: colors.canvas },
            }}
          >
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="room" options={{ headerShown: false }} />
            <Stack.Screen name="friends" options={{ headerShown: false }} />
            <Stack.Screen
              name="edit-profile"
              options={{
                title: 'Edit Profile',
                headerShown: true,
                headerTitleStyle: typography.headingMd,
              }}
            />
          </Stack>
        </AuthGate>
        {/* Force light status bar text (white) on dark canvas — always */}
        <StatusBar style="light" />
      </QueryClientProvider>
      </DBProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.canvas,
  },
});
