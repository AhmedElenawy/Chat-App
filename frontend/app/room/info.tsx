import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { withObservables } from '@nozbe/watermelondb/react';
import { Q } from '@nozbe/watermelondb';
import { switchMap, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { database } from '@/db';
import { useLeaveRoom, useDeleteRoom, useManageMembers } from '@/hooks/useRooms';
import { useFriends } from '@/hooks/useFriends';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { FriendCard } from '@/components/FriendCard';
import { spacing, colors, typography, sizing, rounded } from '@/constants/theme';
import type { FriendUser } from '@/types/api';
import type RoomModel from '@/db/models/Room';
import type RoomMemberModel from '@/db/models/RoomMember';
import type UserModel from '@/db/models/User';

interface Props {
  roomId: number;
  room?: any; // RoomModel
  members: any; // UserModel[]
}

function RoomInfoInner({ roomId, room, members }: Props) {
  const router = useRouter();
  const user = useAuthStore((s) => s.currentUser);

  const { data: friends } = useFriends();
  const leaveMutation = useLeaveRoom();
  const deleteMutation = useDeleteRoom();
  const manageMutation = useManageMembers();

  const [adding, setAdding] = useState(false);

  if (!room) {
    return (
      <View style={[styles.center, { backgroundColor: colors.canvas }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const handleLeave = () => {
    Alert.alert('Leave Group', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: () => leaveMutation.mutate(roomId, { onSuccess: () => router.replace('/(tabs)') }),
      },
    ]);
  };

  const handleDelete = () => {
    Alert.alert('Delete Group', 'This will delete it for everyone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          deleteMutation.mutate(roomId, { onSuccess: () => router.replace('/(tabs)') }),
      },
    ]);
  };

  const handleAddMember = (friendId: number) => {
    manageMutation.mutate(
      { id: roomId, memberIds: [friendId], action: 'add' },
      { onSuccess: () => setAdding(false) },
    );
  };

  const handleRemoveMember = (friendId: number) => {
    Alert.alert('Remove Member', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          manageMutation.mutate({ id: roomId, memberIds: [friendId], action: 'remove' });
        }
      },
    ]);
  };

  let headerName = room.name || 'Group';
  let headerImage = room.imageUrl;
  if (room.type === 'private') {
    const other = members.find((m: any) => m.serverId !== user?.id);
    if (other) {
      headerName = `${other.firstName || ''} ${other.lastName || ''}`.trim() || 'Unknown';
      headerImage = other.image;
    }
  }

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: 'Room Info',
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.textPrimary,
          headerShadowVisible: false,
          headerBackTitleVisible: false,
          headerBackTitle: ''
        }} 
      />
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.canvas }}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
        <Avatar uri={headerImage} name={headerName} size={sizing.avatarXxl} />
        <Text style={[typography.headingLg, styles.name, { color: colors.textPrimary }]}>{headerName}</Text>
        {room.description && room.type === 'group' ? (
          <Text style={[typography.bodyMd, styles.desc, { color: colors.textSecondary }]}>{room.description}</Text>
        ) : null}
      </View>

      {room.type === 'group' && (
        <View style={styles.actions}>
          <Button
            title="Leave Group"
            onPress={handleLeave}
            variant="secondary"
            loading={leaveMutation.isPending}
          />
          <Button
            title="Delete Group"
            onPress={handleDelete}
            variant="danger"
            loading={deleteMutation.isPending}
          />
        </View>
      )}

      {room.type === 'group' && (
        <View style={styles.membersSection}>
          <Text style={[typography.headingMd, { color: colors.textPrimary, marginBottom: spacing.sm }]}>
            Members ({members.length || 0})
          </Text>
          <View style={[styles.friendsList, { borderColor: colors.border, marginBottom: spacing.xl }]}>
            {members.map((m: any) => (
              <FriendCard
                key={m.id}
                friend={{
                  id: m.serverId,
                  first_name: m.firstName,
                  last_name: m.lastName,
                  image: m.image,
                  phone_number: m.phoneNumber,
                  description: m.description,
                }}
                onRemove={m.serverId !== user?.id ? () => handleRemoveMember(m.serverId) : undefined}
              />
            ))}
          </View>

          <View style={styles.membersHeader}>
            <Text style={[typography.headingMd, { color: colors.textPrimary }]}>Add Members</Text>
            <Button
              title={adding ? 'Done' : 'Add'}
              onPress={() => setAdding(!adding)}
              variant="secondary"
            />
          </View>

          {adding && friends && (
            <View style={[styles.friendsList, { borderColor: colors.border }]}>
              {friends
                .filter((f) => !members.some((m: any) => m.serverId === f.id))
                .map((f: FriendUser) => (
                  <FriendCard key={f.id} friend={f} onPress={() => handleAddMember(f.id)} />
                ))}
            </View>
          )}
        </View>
      )}
    </ScrollView>
    </>
  );
}

// @ts-ignore
const EnhancedRoomInfo = withObservables(['roomId'], ({ roomId }: { roomId: number }) => ({
  room: database.collections
    .get<RoomModel>('rooms')
    .query(Q.where('server_id', roomId))
    .observe()
    .pipe(map((rooms: RoomModel[]) => rooms[0] || undefined)),
  members: database.collections
    .get<RoomMemberModel>('room_members')
    .query(Q.where('room_id', roomId))
    .observe()
    .pipe(
      switchMap((roomMembers) => {
        const userIds = roomMembers.map((m) => m.userId);
        if (userIds.length === 0) return of([]);
        return database.collections
          .get<UserModel>('users')
          .query(Q.where('server_id', Q.oneOf(userIds)))
          .observe();
      })
    ),
}))(RoomInfoInner);

export default function RoomInfoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const roomId = Number(id) || 0;

  if (!roomId) {
    return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  }

  return <EnhancedRoomInfo roomId={roomId} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: spacing.xl },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  name: { marginTop: spacing.base, textAlign: 'center' },
  desc: { marginTop: spacing.sm, textAlign: 'center' },
  actions: { gap: spacing.sm, marginBottom: spacing.xl },
  membersSection: {},
  membersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  friendsList: { borderWidth: 1, borderRadius: rounded.md, overflow: 'hidden' },
});
