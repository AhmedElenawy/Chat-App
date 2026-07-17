import React, { useState } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  RefreshControl,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { withObservables } from '@nozbe/watermelondb/react';
import { Q } from '@nozbe/watermelondb';
import { database } from '@/db';
import { RoomCard } from '@/components/RoomCard';
import { spacing, colors, sizing, elevation, FontFamily, rounded, typography } from '@/constants/theme';
import { useAuthStore } from '@/store/authStore';
import { useConnectionStore } from '@/store/connectionStore';
import { Avatar } from '@/components/ui/Avatar';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { useDeleteRoom } from '@/hooks/useRooms';
import { useRemoveFriend } from '@/hooks/useFriends';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { FAB } from '@/components/ui/FAB';
import { syncApi } from '@/api/sync';
import type Room from '@/db/models/Room';
import type RoomMemberModel from '@/db/models/RoomMember';

function RoomsScreenInner({ rooms }: { rooms: Room[] }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.currentUser);
  const [refreshing, setRefreshing] = useState(false);
  const status = useConnectionStore((s) => s.status);
  const deleteMutation = useDeleteRoom();
  const removeFriendMutation = useRemoveFriend();

  const handlePlusPress = () => {
    Alert.alert('New Chat', 'Choose an option', [
      { text: 'Add Friend', onPress: () => router.push('/friends/add') },
      { text: 'Create Group', onPress: () => router.push('/room/create') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await syncApi.pull();
    } catch (e) {
      console.warn('Refresh failed', e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleDelete = (room: Room) => {
    Alert.alert('Delete chat', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (room.type === 'private') {
            const members = await database.collections
              .get<RoomMemberModel>('room_members')
              .query(Q.where('room_id', room.serverId))
              .fetch();
            const other = members.find((m) => m.userId !== user?.id);
            if (other) {
              removeFriendMutation.mutate(other.userId);
            }
          } else {
            deleteMutation.mutate(room.serverId);
          }
        },
      },
    ]);
  };

  const renderRightActions = (progress: any, dragX: any, room: Room) => {
    const trans = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <Pressable onPress={() => handleDelete(room)} style={styles.deleteAction}>
        <Animated.Text style={[styles.deleteText, { transform: [{ scale: trans }] }]}>
          Delete
        </Animated.Text>
      </Pressable>
    );
  };

  const renderHeader = () => (
    <View style={[styles.header, { paddingTop: insets.top, height: insets.top + sizing.headerHeight }]}>
      <Pressable onPress={() => router.push('/(tabs)/profile' as any)}>
        <Avatar uri={user?.image} name={user?.first_name} size={36} />
      </Pressable>
      <Text style={styles.title}>Chats</Text>
      <Pressable onPress={handlePlusPress} style={styles.iconBtn}>
        {/* Placeholder for compose icon */}
        <Text style={{ fontSize: 24, color: colors.primary, lineHeight: 28 }}>+</Text>
      </Pressable>
    </View>
  );

  const renderItem = React.useCallback(({ item }: { item: Room }) => (
    <Swipeable
      renderRightActions={(p, d) => renderRightActions(p, d, item)}
      friction={2}
      rightThreshold={40}
    >
      <RoomCard
        room={item}
        currentUserId={user?.id ?? 0}
        onPress={() => router.push(`/room/${item.serverId}`)}
      />
    </Swipeable>
  ), [user?.id]);

  const getItemLayout = React.useCallback((data: any, index: number) => ({
    length: 72,
    offset: 72 * index,
    index,
  }), []);

  return (
    <View style={styles.container}>
      {renderHeader()}
      <FlatList
        data={rooms}
        keyExtractor={(r) => r.id} // WatermelonDB's internal ID
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        ListEmptyComponent={
          (status === 'connecting' || status === 'syncing') ? (
            <View style={{ padding: spacing.base, gap: spacing.base }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
                  <Skeleton width={sizing.avatarMd} height={sizing.avatarMd} borderRadius={rounded.avatarSm} />
                  <View style={{ gap: spacing.sm }}>
                    <Skeleton width={120} height={16} />
                    <Skeleton width={200} height={14} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <EmptyState
              icon="chat-processing-outline"
              title="No chats yet"
              description="Find friends to chat with."
              actionTitle="Find Friends"
              onAction={() => router.push('/friends/add')}
            />
          )
        }
        contentContainerStyle={rooms.length === 0 && { flex: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      />

      <FAB style={styles.fabPosition} onPress={handlePlusPress}>
        <Text style={styles.fabIcon}>+</Text>
      </FAB>
    </View>
  );
}

export default withObservables([], () => ({
  rooms: database.collections.get<Room>('rooms').query(Q.sortBy('updated_at', Q.desc)).observe(),
}))(RoomsScreenInner);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  header: {
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { ...typography.headingLg, color: colors.textPrimary },
  iconBtn: { padding: 4 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { ...typography.bodyLg, color: colors.textSecondary },
  deleteAction: {
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'flex-end',
    width: 80,
  },
  deleteText: {
    ...typography.bodyMdMedium,
    color: colors.textOnPrimary,
    paddingRight: spacing.base,
  },
  fabPosition: {
    position: 'absolute',
    bottom: 24,
    right: spacing.base,
  },
  fabIcon: {
    color: colors.textOnPrimary,
    fontSize: 28,
    lineHeight: 32,
  },
});
