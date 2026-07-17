import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAuthStore } from '@/store/authStore';
import { useLogout } from '@/hooks/useAuth';
import { Avatar } from '@/components/ui/Avatar';
import { colors, typography, spacing, sizing, rounded, elevation } from '@/constants/theme';

// ── Profile row item ───────────────────────────────────────────────────────

interface RowProps {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  value?: string | null;
  onPress?: () => void;
  destructive?: boolean;
  accessibilityLabel: string;
}

function ProfileRow({ icon, label, value, onPress, destructive, accessibilityLabel }: RowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, pressed && onPress && styles.rowPressed]}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={onPress ? 'button' : 'text'}
    >
      <View
        style={[
          styles.rowIcon,
          { backgroundColor: destructive ? colors.errorBg : colors.primarySoft },
        ]}
      >
        <MaterialCommunityIcons
          name={icon}
          size={sizing.iconMd}
          color={destructive ? colors.error : colors.primary}
        />
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>{label}</Text>
        {value ? (
          <Text style={[styles.rowValue, { color: colors.textPrimary }]} numberOfLines={1}>
            {value}
          </Text>
        ) : null}
      </View>
      {onPress && (
        <MaterialCommunityIcons
          name={destructive ? 'logout' : 'chevron-right'}
          size={sizing.iconMd}
          color={destructive ? colors.error : colors.textTertiary}
        />
      )}
    </Pressable>
  );
}

// ── Screen ─────────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.currentUser);
  const logoutMutation = useLogout();

  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.username || 'User';

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => logoutMutation.mutate(),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* ── Header ──────────────────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top, height: insets.top + sizing.headerHeight }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Profile</Text>
        <Pressable
          onPress={() => router.push('/edit-profile')}
          style={styles.editBtn}
          accessibilityLabel="Edit profile"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons
            name="pencil-outline"
            size={sizing.iconMd}
            color={colors.primary}
          />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero card ───────────────────────────────────────────────── */}
        <View style={[styles.heroCard, elevation.sm]}>
          <Pressable
            onPress={() => router.push('/edit-profile')}
            accessibilityLabel="Change avatar"
            accessibilityRole="button"
          >
            <View style={styles.avatarWrap}>
              <Avatar uri={user?.image} name={user?.first_name} size={sizing.avatarXxl} />
              {/* Edit overlay badge */}
              <View style={styles.avatarBadge}>
                <MaterialCommunityIcons name="camera" size={14} color={colors.textOnPrimary} />
              </View>
            </View>
          </Pressable>

          <Text style={[styles.name, { color: colors.textPrimary }]}>{fullName}</Text>

          {user?.description ? (
            <Text style={[styles.bio, { color: colors.textSecondary }]} numberOfLines={2}>
              {user.description}
            </Text>
          ) : (
            <Pressable
              onPress={() => router.push('/edit-profile')}
              accessibilityLabel="Add a bio"
              accessibilityRole="button"
            >
              <Text style={[styles.bio, { color: colors.textTertiary }]}>+ Add a bio</Text>
            </Pressable>
          )}
        </View>

        {/* ── Info rows ───────────────────────────────────────────────── */}
        <View style={[styles.section, elevation.sm]}>
          <ProfileRow
            icon="email-outline"
            label="Email"
            value={user?.email ?? 'Not set'}
            accessibilityLabel={`Email address: ${user?.email ?? 'not set'}`}
          />
          <View style={styles.divider} />
          <ProfileRow
            icon="phone-outline"
            label="Phone"
            value={user?.phone_number ?? 'Not set'}
            accessibilityLabel={`Phone number: ${user?.phone_number ?? 'not set'}`}
          />
          <View style={styles.divider} />
          <ProfileRow
            icon="account-edit-outline"
            label="Edit Profile"
            onPress={() => router.push('/edit-profile')}
            accessibilityLabel="Open edit profile screen"
          />
        </View>

        {/* ── Account actions ──────────────────────────────────────────── */}
        <View style={[styles.section, elevation.sm]}>
          <ProfileRow
            icon="logout"
            label="Sign Out"
            onPress={handleLogout}
            destructive
            accessibilityLabel="Sign out of account"
          />
        </View>

        {/* ── App version ─────────────────────────────────────────────── */}
        <Text style={[styles.version, { color: colors.textTertiary }]}>Leado v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },

  // ── Header ──────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    ...typography.headingMd,
  },
  editBtn: {
    width: sizing.hitMin,
    height: sizing.hitMin,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Scroll content ───────────────────────────────────────────────────────
  scroll: {
    padding: spacing.base,
    gap: spacing.md,
  },

  // ── Hero card ────────────────────────────────────────────────────────────
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: rounded.card,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  name: {
    ...typography.headingLg,
    textAlign: 'center',
  },
  bio: {
    ...typography.bodyMd,
    textAlign: 'center',
  },

  // ── Sections ─────────────────────────────────────────────────────────────
  section: {
    backgroundColor: colors.surface,
    borderRadius: rounded.card,
    overflow: 'hidden',
  },

  // ── Row ──────────────────────────────────────────────────────────────────
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    minHeight: sizing.hitMin,
    gap: spacing.md,
  },
  rowPressed: {
    backgroundColor: colors.ripple,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: rounded.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowContent: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    ...typography.caption,
  },
  rowValue: {
    ...typography.bodyMd,
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle,
    marginLeft: spacing.base + 36 + spacing.md,
  },

  // ── Version ──────────────────────────────────────────────────────────────
  version: {
    ...typography.caption,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
