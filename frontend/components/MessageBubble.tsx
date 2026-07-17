import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { withObservables } from '@nozbe/watermelondb/react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Avatar } from './ui/Avatar';
import { ReactionChip } from './ui/ReactionChip';
import { colors, spacing, rounded, typography, sizing } from '@/constants/theme';
import { getFullImageUrl } from '@/constants/env';
import { Q } from '@nozbe/watermelondb';
import { database } from '@/db';
import { map } from 'rxjs/operators';
import type MessageModel from '@/db/models/Message';
import type UserModel from '@/db/models/User';
import { Pressable } from 'react-native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props {
  message: MessageModel;
  sender?: UserModel; // Injected by withObservables
  currentUserId: number;
  isFirstInGroup?: boolean;
  isLastInGroup?: boolean;
  isGroupChat?: boolean;
  onLongPress?: (m: MessageModel) => void;
  onRetry?: (m: MessageModel) => void;
}

const MessageBubbleInner = ({
  message,
  sender,
  currentUserId,
  isFirstInGroup = true,
  isLastInGroup = true,
  isGroupChat = false,
  onLongPress,
  onRetry,
}: Props) => {
  if (message.type === 'system') {
    return (
      <View style={styles.systemBubble}>
        <Text style={[typography.bodySm, { color: colors.textTertiary }]}>{message.body}</Text>
      </View>
    );
  }

  const isSelf = message.senderId === currentUserId;
  const isTemp = message.syncState === 'pending' || message.syncState === 'failed';
  const isFailed = message.syncState === 'failed';

  let bubbleBg: string = isSelf ? colors.bubbleSent : colors.bubbleReceived;
  let textColor: string = isSelf ? colors.bubbleSentText : colors.bubbleReceivedText;

  if (isSelf && isTemp && !isFailed) {
    bubbleBg = colors.bubblePending;
  }

  const senderName = sender
    ? [sender.firstName, sender.lastName].filter(Boolean).join(' ') || 'User'
    : 'User';
  const senderImage = sender?.image || null;

  let meta: any = {};
  try {
    meta = message.metadata ? JSON.parse(message.metadata) : {};
  } catch (e) {
    // Ignore
  }

  const getBorderRadius = () => {
    const br = 18;
    const tail = 4;
    return {
      borderTopLeftRadius: br,
      borderTopRightRadius: br,
      borderBottomLeftRadius: !isSelf && isLastInGroup ? tail : br,
      borderBottomRightRadius: isSelf && isLastInGroup ? tail : br,
    };
  };

  const renderStatusIcon = () => {
    if (!isSelf) return null;
    if (isTemp && !isFailed) {
      return <MaterialCommunityIcons name="clock-outline" size={12} color={colors.textOnPrimary + '80'} />;
    }
    if (isFailed) {
      return <MaterialCommunityIcons name="alert-circle-outline" size={12} color={colors.error} />;
    }
    return <MaterialCommunityIcons name="check" size={12} color={colors.textOnPrimary + '80'} />;
  };

  const isMedia = message.type === 'image' || message.type === 'video';
  const isFile = message.type === 'file';

  // --- Animation Setup ---
  const appearScale = useSharedValue(0.85);
  const appearOpacity = useSharedValue(0);

  useEffect(() => {
    // Appear animation on mount
    appearScale.value = withTiming(1.0, {
      duration: 150,
      easing: Easing.out(Easing.quad),
    });
    // If it's a pending message (optimistic send), we only go up to 0.4 opacity immediately
    appearOpacity.value = withTiming((isSelf && isTemp && !isFailed) ? 0.4 : 1.0, {
      duration: 150,
      easing: Easing.out(Easing.quad),
    });
  }, []);

  // Update opacity when state changes (e.g. pending -> synced)
  useEffect(() => {
    if (appearOpacity.value > 0) { // Only animate after initial mount
      appearOpacity.value = withTiming((isSelf && isTemp && !isFailed) ? 0.4 : 1.0, {
        duration: 150,
        easing: Easing.out(Easing.quad),
      });
    }
  }, [isTemp, isFailed, isSelf]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: appearOpacity.value,
    transform: [{ scale: appearScale.value }],
  }));

  return (
    <AnimatedPressable
      onLongPress={() => onLongPress?.(message)}
      style={[
        styles.row,
        isSelf ? styles.rowSelf : styles.rowOther,
        { marginTop: isFirstInGroup ? spacing.sm : 2 },
        animatedStyle,
      ]}
    >
      {!isSelf && (
        <View style={styles.avatarWrapper}>
          {isLastInGroup && <Avatar uri={senderImage} name={senderName} size={sizing.avatarSm} />}
        </View>
      )}

      <View
        style={[
          styles.bubble,
          { backgroundColor: isMedia ? 'transparent' : bubbleBg },
          getBorderRadius(),
          isSelf && isFailed && styles.bubbleFailed,
        ]}
      >
        {!isSelf && isGroupChat && isFirstInGroup && (
          <Text 
            style={[typography.bodyMdMedium, { color: colors.primary, marginBottom: 4 }]}
            maxFontSizeMultiplier={2}
          >
            {senderName}
          </Text>
        )}

        {message.type === 'text' && !!message.body && (
          <Text 
            style={[typography.bodyLg, { color: textColor }]}
            maxFontSizeMultiplier={2}
          >
            {message.body}
          </Text>
        )}

        {isMedia && (
          <View style={[styles.mediaContainer, getBorderRadius()]}>
            <Image
              source={{ uri: getFullImageUrl(meta.url) }}
              style={styles.mediaImg}
              contentFit="cover"
            />
            {message.type === 'video' && (
              <View style={styles.playOverlay}>
                <MaterialCommunityIcons name="play-circle" size={48} color={colors.textOnPrimary} />
              </View>
            )}
            {isFailed && (
              <Pressable style={styles.uploadOverlay} onPress={() => onRetry?.(message)}>
                <MaterialCommunityIcons name="refresh" size={32} color={colors.textOnPrimary} />
                <Text style={{ color: colors.textOnPrimary, marginTop: 8 }}>Retry</Text>
              </Pressable>
            )}
          </View>
        )}

        {isFile && (
          <View style={[styles.fileRow, { backgroundColor: colors.surfaceRaised }]}>
            <MaterialCommunityIcons name="file-document-outline" size={sizing.iconXl || 32} color={textColor} />
            <View style={styles.fileInfo}>
              <Text 
                style={[typography.bodyMdMedium, { color: textColor }]} 
                numberOfLines={1}
                maxFontSizeMultiplier={2}
              >
                {meta.filename || 'File'}
              </Text>
              <Text 
                style={[typography.bodySm, { color: colors.textSecondary }]}
                maxFontSizeMultiplier={2}
              >
                {meta.size ? `${(meta.size / 1024).toFixed(0)} KB` : ''}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.timeRow}>
          <Text
            maxFontSizeMultiplier={2}
            style={[
              typography.bodySm,
              { color: isSelf ? (isMedia ? colors.textSecondary : colors.textOnPrimary + '80') : colors.textSecondary },
            ]}
          >
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          {renderStatusIcon()}
        </View>
      </View>

      {meta.reactions && Array.isArray(meta.reactions) && meta.reactions.length > 0 && (
        <View style={[styles.reactionsRow, isSelf ? styles.reactionsRowSelf : styles.reactionsRowOther]}>
          {meta.reactions.map((r: any, idx: number) => (
            <ReactionChip 
              key={idx} 
              emoji={r.emoji} 
              count={r.count} 
              isActive={r.isActive} 
              onPress={() => {}} // stub
            />
          ))}
        </View>
      )}
    </AnimatedPressable>
  );
};

export const MessageBubble = withObservables(
  ['message'],
  ({ message }: { message: MessageModel }) => ({
    message: message.observe(),
    sender: database.collections
      .get<UserModel>('users')
      .query(Q.where('server_id', message.senderId))
      .observe()
      .pipe(map((users) => users[0] || null)),
  }),
)(MessageBubbleInner);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
    alignItems: 'flex-end',
  },
  rowSelf: {
    justifyContent: 'flex-end',
  },
  rowOther: {
    justifyContent: 'flex-start',
  },
  avatarWrapper: {
    width: sizing.avatarSm,
    height: sizing.avatarSm,
  },
  bubble: {
    maxWidth: '72%',
    paddingVertical: spacing.bubbleH,
    paddingHorizontal: spacing.bubbleV,
  },
  bubbleFailed: {
    borderWidth: 1,
    borderColor: colors.error,
    backgroundColor: colors.errorBg,
  },
  systemBubble: {
    alignSelf: 'center',
    paddingVertical: spacing.xs,
    marginVertical: spacing.sm,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  mediaContainer: {
    overflow: 'hidden',
    position: 'relative',
    maxWidth: sizing.mediaThumb,
    maxHeight: sizing.mediaThumbH,
  },
  mediaImg: {
    width: sizing.mediaThumb,
    height: sizing.mediaThumbH,
    backgroundColor: colors.surfaceRaised,
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.surfaceOverlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: rounded.md,
  },
  fileInfo: {
    flex: 1,
  },
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: -8,
    marginBottom: 4,
    zIndex: 1,
  },
  reactionsRowSelf: {
    justifyContent: 'flex-end',
    marginRight: spacing.sm,
  },
  reactionsRowOther: {
    justifyContent: 'flex-start',
    marginLeft: sizing.avatarSm + spacing.sm,
  },
});
