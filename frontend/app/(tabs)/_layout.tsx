import React from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, sizing, spacing, typography, elevation } from '@/constants/theme';

// ── Inline SVG tab icons ───────────────────────────────────────────────────
// Using @expo/vector-icons (MaterialCommunityIcons) — already in package.json.
// No image assets needed.
import { MaterialCommunityIcons } from '@expo/vector-icons';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface TabIconProps {
  name: IconName;
  focused: boolean;
  color: string;
}

function TabIcon({ name, focused, color }: TabIconProps) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <MaterialCommunityIcons name={name} size={sizing.iconLg} color={color} />
    </View>
  );
}

// ── Tab bar layout ─────────────────────────────────────────────────────────

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  /**
   * Tab bar height = fixed height + device safe-area bottom.
   * Design ref: design.md §sizing.tabBarHeight (56dp) + §spacing.safeBottom
   */
  const tabBarHeight = sizing.tabBarHeight + (Platform.OS === 'ios' ? insets.bottom : 0);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        // ── Tab bar surface ────────────────────────────────────────────────
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: tabBarHeight,
          paddingBottom: Platform.OS === 'ios' ? insets.bottom : spacing.xs,
          paddingTop: spacing.xs,
          // Elevation — design.md §elevation.md
          ...elevation.md,
        },

        // ── Active / inactive tints ────────────────────────────────────────
        // Design ref: design.md §tab-bar — teal active, textSecondary inactive
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,

        // ── Label style — design.md §bodySm ───────────────────────────────
        tabBarLabelStyle: {
          ...typography.bodySmMedium,
          marginTop: -2,
        },

        // ── Keyboard hides tab bar on Android ─────────────────────────────
        tabBarHideOnKeyboard: true,
      }}
    >
      {/* ── Chats tab ───────────────────────────────────────────────── */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Chats',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name={focused ? 'message-text' : 'message-text-outline'}
              focused={focused}
              color={color}
            />
          ),
        }}
      />

      {/* ── Friends tab ─────────────────────────────────────────────── */}
      <Tabs.Screen
        name="friends"
        options={{
          title: 'Friends',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name={focused ? 'account-group' : 'account-group-outline'}
              focused={focused}
              color={color}
            />
          ),
        }}
      />

      {/* ── Profile tab ─────────────────────────────────────────────── */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name={focused ? 'account-circle' : 'account-circle-outline'}
              focused={focused}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  /**
   * Icon wrap: gives each icon a 44dp minimum hit area (design.md §sizing.hitMin)
   * and applies the teal-tinted selection background when focused.
   */
  iconWrap: {
    width: sizing.hitMin,
    height: sizing.hitMin - 8, // slightly shorter to fit tab bar height nicely
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  iconWrapActive: {
    backgroundColor: colors.primarySoft, // teal 15% — subtle active tint
  },
});
