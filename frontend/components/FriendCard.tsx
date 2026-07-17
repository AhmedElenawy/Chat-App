import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Avatar } from './ui/Avatar';
import { colors, spacing, typography, sizing, rounded } from '@/constants/theme';
import type { FriendUser } from '@/types/api';

interface Props {
  friend: FriendUser;
  onPress?: () => void;
  onRemove?: () => void;
}

export function FriendCard({ friend, onPress, onRemove }: Props) {
  const name = [friend.first_name, friend.last_name].filter(Boolean).join(' ') || 'User';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.row,
        { opacity: pressed ? 0.75 : 1 },
      ]}
      onPress={onPress}
    >
      <View style={{ position: 'relative' }}>
        <Avatar uri={friend.image} name={name} size={sizing.avatarMd} />
      </View>

      <View style={styles.info}>
        <Text style={[typography.headingSm, { color: colors.textPrimary }]} numberOfLines={1}>
          {name}
        </Text>
        <Text style={[typography.bodyMd, { color: colors.textSecondary }]} numberOfLines={1}>
          {friend.description || 'Available'}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {onPress && (
          <Pressable
            onPress={onPress}
            style={[styles.actionBtn, { backgroundColor: colors.primarySoft }]}
            hitSlop={8}
          >
            <MaterialCommunityIcons name="chat-outline" size={16} color={colors.primary} />
            <Text style={[typography.bodySmMedium, { color: colors.primary, marginLeft: 4 }]}>Message</Text>
          </Pressable>
        )}
        {onRemove && (
          <Pressable
            onPress={onRemove}
            style={[styles.actionBtn, { backgroundColor: colors.errorBg }]}
            hitSlop={8}
          >
            <MaterialCommunityIcons name="account-remove-outline" size={16} color={colors.error} />
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
    gap: spacing.sm,
  },
  info: { 
    flex: 1,
    justifyContent: 'center',
  },
  actionBtn: { 
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: rounded.sm,
  },
});
