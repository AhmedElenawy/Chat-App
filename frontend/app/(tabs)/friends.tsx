import React from 'react';
import { View, FlatList, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFriends, useRemoveFriend } from '@/hooks/useFriends';
import { database } from '@/db';
import { Q } from '@nozbe/watermelondb';
import type RoomModel from '@/db/models/Room';
import type RoomMemberModel from '@/db/models/RoomMember';
import { FriendCard } from '@/components/FriendCard';
import { spacing, colors, sizing, typography, elevation } from '@/constants/theme';
import { EmptyState } from '@/components/ui/EmptyState';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';

export default function FriendsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: friends, isLoading, isError, refetch } = useFriends();
  const removeMutation = useRemoveFriend();

  const handleRemove = (id: number, name: string) => {
    Alert.alert('Remove Friend', `Are you sure you want to remove ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeMutation.mutate(id) },
    ]);
  };

  const handlePressFriend = async (friendId: number) => {
    try {
      const roomMembers = await database.collections
        .get<RoomMemberModel>('room_members')
        .query(Q.where('user_id', friendId))
        .fetch();
      
      const roomServerIds = roomMembers.map(rm => rm.roomId);
      
      if (roomServerIds.length > 0) {
        const matchingRooms = await database.collections
          .get<RoomModel>('rooms')
          .query(Q.where('type', 'private'), Q.where('server_id', Q.oneOf(roomServerIds)))
          .fetch();

        if (matchingRooms.length > 0) {
          router.push(`/room/${matchingRooms[0].serverId}`);
          return;
        }
      }
      
      Alert.alert('Error', 'Could not find a chat with this friend. Try creating one!');
    } catch (e) {
      Alert.alert('Error', 'Something went wrong while opening chat.');
    }
  };

  const renderHeader = () => (
    <View style={[styles.header, { paddingTop: insets.top, height: insets.top + sizing.headerHeight }]}>
      <Text style={[typography.headingLg, { color: colors.textPrimary }]}>Friends</Text>
      <Pressable onPress={() => router.push('/friends/add')} style={styles.iconBtn}>
        <MaterialCommunityIcons name="account-plus" size={sizing.iconLg} color={colors.primary} />
      </Pressable>
    </View>
  );

  const renderItem = React.useCallback(({ item }: { item: any }) => (
    <FriendCard
      friend={item}
      onPress={() => handlePressFriend(item.id)}
      onRemove={() => handleRemove(item.id, item.first_name || 'User')}
    />
  ), []);

  const getItemLayout = React.useCallback((data: any, index: number) => ({
    length: 76,
    offset: 76 * index,
    index,
  }), []);

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.canvas }]}>
        {renderHeader()}
        <View style={styles.center}>
          <Text style={{ color: colors.textSecondary }}>Loading friends...</Text>
        </View>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.canvas }]}>
        {renderHeader()}
        <EmptyState
          icon="alert-circle-outline"
          title="Failed to load friends"
          description="Could not connect to the server."
          actionTitle="Retry"
          onAction={() => refetch()}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.canvas }]}>
      {renderHeader()}
      <FlatList
        data={friends}
        keyExtractor={(f) => f.id.toString()}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        ListEmptyComponent={
          <EmptyState
            icon="account-group-outline"
            title="No friends yet"
            description="Add some friends to start chatting."
            actionTitle="Find Friends"
            onAction={() => router.push('/friends/add')}
          />
        }
        contentContainerStyle={friends?.length === 0 && { flex: 1 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  iconBtn: { 
    padding: spacing.xs,
    width: sizing.hitMin,
    height: sizing.hitMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
