import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useConnectionStore } from '@/store/connectionStore';
import { colors, spacing, typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

/**
 * SyncBanner Component
 * Renders a small contextual banner when the app is reconnecting or offline.
 * Implements design rules for {sync-banner} and {sync-banner-error}.
 */
export default function SyncBanner() {
  const status = useConnectionStore((s) => s.status);

  if (status === 'connected') return null;

  if (status === 'degraded') {
    return (
      <View style={[styles.container, styles.warningBg]}>
        <Ionicons name="warning-outline" size={16} color={colors.warning} />
        <Text style={[styles.text, styles.warningText]}>Sync degraded. Falling back to basic fetch.</Text>
      </View>
    );
  }

  // Connecting usually happens quickly, maybe just show reconnecting
  if (status === 'connecting' || status === 'syncing') {
    return (
      <View style={[styles.container, styles.warningBg]}>
        <Ionicons name="sync" size={16} color={colors.warning} />
        <Text style={[styles.text, styles.warningText]}>Reconnecting…</Text>
      </View>
    );
  }

  if (status === 'offline') {
    return (
      <View style={[styles.container, styles.errorBg]}>
        <Ionicons name="cloud-offline" size={16} color={colors.error} />
        <Text style={[styles.text, styles.errorText]}>No internet connection</Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    paddingHorizontal: spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    justifyContent: 'center',
  },
  warningBg: {
    backgroundColor: colors.warningBg,
  },
  errorBg: {
    backgroundColor: colors.errorBg,
  },
  text: {
    ...typography.bodySm,
  },
  warningText: {
    color: colors.warning,
  },
  errorText: {
    color: colors.error,
  },
});
