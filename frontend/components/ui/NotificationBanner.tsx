import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, typography, spacing, rounded, elevation } from '@/constants/theme';
import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';

export function NotificationBanner({ onNotificationTap }: { onNotificationTap: (data: any) => void }) {
  const insets = useSafeAreaInsets();
  const [notification, setNotification] = useState<FirebaseMessagingTypes.RemoteMessage | null>(null);

  // Animation values
  const translateY = useSharedValue(-150);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Listen for foreground notifications
    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
      setNotification(remoteMessage);
      // Slide in
      translateY.value = withSpring(insets.top + spacing.sm, { damping: 15, stiffness: 120 });
      opacity.value = withTiming(1, { duration: 200 });

      // Auto-hide after 4 seconds
      setTimeout(() => {
        hideBanner();
      }, 4000);
    });

    return unsubscribe;
  }, [insets.top]);

  const hideBanner = () => {
    opacity.value = withTiming(0, { duration: 200 });
    translateY.value = withTiming(-150, { duration: 300 }, (finished) => {
      if (finished) {
        runOnJS(setNotification)(null);
      }
    });
  };

  const handleTap = () => {
    if (notification) {
      onNotificationTap(notification.data);
    }
    hideBanner();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (!notification) return null;

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Pressable onPress={handleTap} style={styles.card}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="bell-ring" size={24} color={colors.textOnPrimary} />
        </View>
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={1}>
            {notification.notification?.title || 'New Message'}
          </Text>
          <Text style={styles.body} numberOfLines={2}>
            {notification.notification?.body || 'You received a new message.'}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingHorizontal: spacing.base,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: rounded.lg,
    padding: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    ...elevation.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderSubtle,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  title: {
    ...typography.bodyMdMedium,
    color: colors.textPrimary,
  },
  body: {
    ...typography.bodySm,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
