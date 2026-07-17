import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { withObservables } from '@nozbe/watermelondb/react';
import { Q } from '@nozbe/watermelondb';
import { switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { Avatar } from './ui/Avatar';
import { rounded, colors, sizing, spacing, FontFamily, typography } from '@/constants/theme';
import type RoomModel from '@/db/models/Room';
import type MessageModel from '@/db/models/Message';
import type UserModel from '@/db/models/User';
import type RoomMemberModel from '@/db/models/RoomMember';

interface Props {
  room: RoomModel;
  currentUserId: number;
  onPress: () => void;
  latestMessage: MessageModel[];
  members: UserModel[];
}

const RoomCardInner = ({ room, currentUserId, onPress, latestMessage, members }: Props) => {
  let name = room.name;
  let image = room.imageUrl;

  if (room.type === 'private') {
    const other = members.find((m) => m.serverId !== currentUserId);
    if (other) {
      name = `${other.firstName || ''} ${other.lastName || ''}`.trim() || 'Unknown';
      image = other.image;
    }
  }

  const lastMsg = latestMessage[0];
  const snippet = lastMsg
    ? lastMsg.type === 'text'
      ? lastMsg.body
      : `[${lastMsg.type}]`
    : room.description || 'No messages yet';

  // Format timestamp if lastMsg exists
  let timeStr = '';
  if (lastMsg) {
    const d = new Date(lastMsg.timestamp);
    timeStr = `${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`;
  }

  // TODO: Add unread count logic when available from backend
  const unreadCount = 0;
  const isUnread = unreadCount > 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isUnread ? `${name}, ${unreadCount} unread messages` : name}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, isUnread && styles.unreadRow]}
      onPress={onPress}
    >
      <View>
        <Avatar uri={image} name={name} size={sizing.avatarMd} />
      </View>

      <View style={styles.info}>
        <Text
          style={[
            styles.name,
            isUnread && { color: colors.textPrimary },
          ]}
          numberOfLines={1}
        >
          {name || 'Unnamed'}
        </Text>
        <Text
          style={[
            styles.desc,
            isUnread && { ...typography.bodyMdMedium, color: colors.textPrimary },
            !isUnread && { color: colors.textSecondary },
          ]}
          numberOfLines={1}
        >
          {snippet}
        </Text>
      </View>

      <View style={styles.meta}>
        <Text style={[styles.time, { color: colors.textTertiary }]}>{timeStr}</Text>
        {isUnread && (
          <View style={styles.badge} accessible={true} accessibilityLabel={`${unreadCount} unread`}>
            <Text style={styles.badgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
};

export const RoomCard = withObservables(
  ['room', 'currentUserId'],
  ({ room, currentUserId }: { room: RoomModel; currentUserId: number }) => ({
    room: room.observe(),
    latestMessage: room.collections
      .get<MessageModel>('messages')
      .query(Q.where('room_id', room.serverId), Q.sortBy('timestamp', Q.desc), Q.take(1))
      .observe(),
    members: room.collections
      .get<RoomMemberModel>('room_members')
      .query(Q.where('room_id', room.serverId))
      .observe()
      .pipe(
        switchMap((roomMembers) => {
          const userIds = roomMembers.map((m) => m.userId);
          if (userIds.length === 0) return of([]);
          return room.collections
            .get<UserModel>('users')
            .query(Q.where('server_id', Q.oneOf(userIds)))
            .observe();
        })
      ),
  }),
)(RoomCardInner);

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.canvas,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.listRowH, // 12
    paddingHorizontal: spacing.listRowV, // 16
    minHeight: sizing.hitMin, // 44
    gap: spacing.avatarGap, // 12
  },
  unreadRow: {
    backgroundColor: colors.surface,
  },
  pressed: {
    backgroundColor: colors.ripple,
  },
  info: { flex: 1, justifyContent: 'center' },
  name: { ...typography.headingSm, color: colors.textPrimary },
  desc: { ...typography.bodyMd },
  meta: { alignItems: 'flex-end', justifyContent: 'flex-start', paddingTop: 2 },
  time: { ...typography.bodySm, color: colors.textTertiary },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: rounded.chip,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  badgeText: {
    ...typography.bodySmMedium,
    color: colors.textOnPrimary,
  },
});
