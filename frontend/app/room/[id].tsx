import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { withObservables } from '@nozbe/watermelondb/react';
import { Q } from '@nozbe/watermelondb';
import { database } from '@/db';
import { switchMap, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { useAuthStore } from '@/store/authStore';
import { chatApi } from '@/api/chat';
import { mediaApi } from '@/api/media';
import { messagesApi } from '@/api/messages';
import { upsertMessagesFromApi } from '@/db/upsert';
import { ComposerBar } from '@/components/ComposerBar';
import SyncBanner from '@/components/SyncBanner';
import { Avatar } from '@/components/ui/Avatar';
import { ReactionChip } from '@/components/ui/ReactionChip';
import { FAB } from '@/components/ui/FAB';
import { MessageBubble } from '@/components/MessageBubble';
import { spacing, colors, sizing, elevation, typography } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type RoomModel from '@/db/models/Room';
import type RoomMemberModel from '@/db/models/RoomMember';
import type UserModel from '@/db/models/User';
import type MessageModel from '@/db/models/Message';

function ChatRoomInner({ roomId, room, messages, members }: { roomId: number; room?: RoomModel; messages: MessageModel[]; members: UserModel[] }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.currentUser);
  const insets = useSafeAreaInsets();

  const [text, setText] = useState('');
  const [sendingTempIds, setSendingTempIds] = useState<Set<number>>(new Set());
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const listRef = useRef<FlatList>(null);

  const prevMessagesLength = useRef(messages.length);
  useEffect(() => {
    if (messages.length > prevMessagesLength.current) {
      const latest = messages[0];
      const isSelf = latest?.senderId === user?.id;
      if (isSelf || !showScrollToBottom) {
        setTimeout(() => {
          listRef.current?.scrollToOffset({ offset: 0, animated: true });
        }, 100);
      }
    }
    prevMessagesLength.current = messages.length;
  }, [messages.length, showScrollToBottom, user?.id, messages]);

  const handleSendText = (text: string) => {
    chatApi.sendMessage(roomId, text, 'text');
  };

  const handleSendMedia = async (file: {
    uri: string;
    name: string;
    type: string;
    mimeType: 'image' | 'video' | 'file';
  }) => {
    const tempId = Date.now();
    setSendingTempIds((s) => new Set(s).add(tempId));

    try {
      const res = await mediaApi.upload(file);
      await chatApi.sendMessage(roomId, '', file.mimeType, res.metadata);
    } catch (e) {
      Alert.alert('Upload Failed', 'Could not upload media file.');
    } finally {
      setSendingTempIds((s) => {
        const next = new Set(s);
        next.delete(tempId);
        return next;
      });
    }
  };

  const handleLongPress = (msg: MessageModel) => {
    const isSelf = msg.senderId === user?.id;
    const options: any[] = [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Copy', onPress: () => {} }, // stub
      { text: 'React', onPress: () => {} }, // stub
    ];

    if (isSelf) {
      options.push({
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await database.write(async () => {
              await msg.markAsDeleted();
            });
            if (msg.serverId) {
              await messagesApi.delete(roomId, msg.serverId);
            }
          } catch (e) {
            Alert.alert('Delete Failed', 'Could not delete the message.');
          }
        },
      });
    }
    Alert.alert('Message Options', '', options as any);
  };

  let headerName = room?.name || 'Loading...';
  let headerImage = room?.imageUrl;
  if (room?.type === 'private') {
    const other = members.find((m) => m.serverId !== user?.id);
    if (other) {
      headerName = `${other.firstName || ''} ${other.lastName || ''}`.trim() || 'Unknown';
      headerImage = other.image;
    }
  }

  const renderHeader = () => (
    <View style={[styles.header, { paddingTop: insets.top, height: insets.top + sizing.headerHeight }]}>
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <MaterialCommunityIcons name="chevron-left" size={sizing.iconXl || 32} color={colors.textSecondary} />
      </Pressable>
      <Pressable style={styles.headerInfo} onPress={() => router.push(`/room/info?id=${roomId}`)}>
        <View style={{ position: 'relative' }}>
          <Avatar uri={headerImage} name={headerName} size={sizing.avatarSm} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[typography.headingMd, { color: colors.textPrimary }]} numberOfLines={1}>
            {headerName}
          </Text>
          <Text style={[typography.bodySm, { color: colors.textSecondary }]}>
            {room?.type === 'group' ? 'Tap for info' : 'Private Chat'}
          </Text>
        </View>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Pressable style={styles.iconBtn}>
          <MaterialCommunityIcons name="phone-outline" size={sizing.iconMd} color={colors.textSecondary} />
        </Pressable>
        <Pressable style={styles.iconBtn} onPress={() => router.push(`/room/info?id=${roomId}`)}>
          <MaterialCommunityIcons name="information-outline" size={sizing.iconMd} color={colors.textSecondary} />
        </Pressable>
      </View>
    </View>
  );

  // Grouping logic for bubbles
  const renderMessage = React.useCallback(({ item, index }: { item: any, index: number }) => {
    const prev = messages[index + 1]; // next in array (older message due to inverted list)
    const next = messages[index - 1]; // prev in array (newer message)
    
    // Inverted list: index 0 is newest
    // isFirstInGroup means it's the TOP-MOST message visually (oldest in the consecutive group)
    // which corresponds to `prev` (older) having a DIFFERENT sender.
    const isFirstInGroup = !prev || prev.senderId !== item.senderId || (item.timestamp - prev.timestamp > 5 * 60000);
    
    // isLastInGroup means it's the BOTTOM-MOST message visually (newest in the consecutive group)
    // which corresponds to `next` (newer) having a DIFFERENT sender.
    const isLastInGroup = !next || next.senderId !== item.senderId || (next.timestamp - item.timestamp > 5 * 60000);

    return (
      <MessageBubble
        message={item}
        currentUserId={user?.id ?? 0}
        isGroupChat={room?.type === 'group'}
        isFirstInGroup={isFirstInGroup}
        isLastInGroup={isLastInGroup}
        onLongPress={handleLongPress}
        onRetry={() => chatApi.retryMessage(item.localUuid)}
      />
    );
  }, [messages, room?.type, user?.id]);

  const failedCount = messages.filter(m => m.syncState === 'failed').length;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.canvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {renderHeader()}

      <SyncBanner />

      {failedCount > 0 && (
        <View style={styles.failedBanner}>
          <MaterialCommunityIcons name="alert-circle" size={20} color={colors.error} />
          <Text style={styles.failedBannerText}>{failedCount} message(s) failed to send</Text>
        </View>
      )}

      <FlatList
        ref={listRef}
        data={messages}
        inverted
        removeClippedSubviews={true}
        keyExtractor={(m) => m.localUuid || String(m.id)}
        renderItem={renderMessage}
        contentContainerStyle={{ paddingBottom: spacing.base }}
        onScroll={(e) => {
          const y = e.nativeEvent.contentOffset.y;
          const layoutHeight = e.nativeEvent.layoutMeasurement.height;
          setShowScrollToBottom(y > layoutHeight * 3);
        }}
        scrollEventThrottle={16}
      />

      {showScrollToBottom && (
        <FAB
          style={styles.fabPosition}
          onPress={() => listRef.current?.scrollToOffset({ offset: 0, animated: true })}
        >
          <MaterialCommunityIcons name="chevron-down" size={28} color={colors.textOnPrimary} />
        </FAB>
      )}



      <ComposerBar onSendText={handleSendText} onSendMedia={handleSendMedia} />

    </KeyboardAvoidingView>
  );
}

const EnhancedChatRoom = withObservables(['roomId'], ({ roomId }: { roomId: number }) => ({
  room: database.collections.get<RoomModel>('rooms').query(Q.where('server_id', roomId)).observe().pipe(
    map((rooms: RoomModel[]) => rooms[0] || undefined)
  ),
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
  messages: database.collections.get<MessageModel>('messages').query(Q.where('room_id', roomId), Q.sortBy('timestamp', Q.desc))
    .observe(),
}))(ChatRoomInner);

export default function ChatRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const roomId = Number(id) || 0;

  if (!roomId) {
    return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  }

  return <EnhancedChatRoom roomId={roomId} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBtn: { padding: 4 },
  backBtn: { padding: 8, marginLeft: -8, marginRight: 4 },
  fabPosition: {
    position: 'absolute',
    bottom: 80,
    right: spacing.base,
  },
  failedBanner: {
    backgroundColor: colors.errorBg,
    padding: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  failedBannerText: {
    ...typography.bodySmMedium,
    color: colors.error,
  },
});
