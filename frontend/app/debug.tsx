import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { database } from '@/db';
import { useConnectionStore } from '@/store/connectionStore';
import { colors, spacing, typography, rounded } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import SyncState from '@/db/models/SyncState';
import Room from '@/db/models/Room';
import Message from '@/db/models/Message';
import User from '@/db/models/User';
import { Q } from '@nozbe/watermelondb';

export default function DebugScreen() {
  const router = useRouter();
  const wsStatus = useConnectionStore((s) => s.status);

  const [cursor, setCursor] = useState<string>('Loading...');
  const [roomCount, setRoomCount] = useState<number>(0);
  const [messageCount, setMessageCount] = useState<number>(0);
  const [userCount, setUserCount] = useState<number>(0);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        const cursorRecords = await database.get<SyncState>('sync_state').query(Q.where('key', 'sync_cursor')).fetch();
        if (active) setCursor(cursorRecords.length > 0 ? cursorRecords[0].value : 'None');

        const rooms = await database.get<Room>('rooms').query().fetchCount();
        if (active) setRoomCount(rooms);

        const msgs = await database.get<Message>('messages').query().fetchCount();
        if (active) setMessageCount(msgs);

        const users = await database.get<User>('users').query().fetchCount();
        if (active) setUserCount(users);

      } catch (e) {
        if (active) setCursor('Error reading DB');
      }
    };

    loadData();
    const interval = setInterval(loadData, 2000); // refresh every 2s

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (!__DEV__) {
    return (
      <View style={styles.container}>
        <Text style={{ color: colors.textPrimary }}>Not available in production.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={{ padding: 8 }}>
          <MaterialCommunityIcons name="chevron-left" size={32} color={colors.textPrimary} />
        </Pressable>
        <Text style={[typography.headingMd, { color: colors.textPrimary }]}>Developer Debug</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>WebSocket</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Connection State</Text>
            <Text style={[styles.value, { color: wsStatus === 'connected' ? colors.success : colors.error }]}>
              {wsStatus}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sync Engine</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Cursor</Text>
            <Text style={[styles.value, { fontSize: 10 }]} selectable>
              {cursor}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>WatermelonDB (Local)</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Rooms</Text>
            <Text style={styles.value}>{roomCount}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Messages</Text>
            <Text style={styles.value}>{messageCount}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Users (Cached)</Text>
            <Text style={styles.value}>{userCount}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 12,
  },
  scroll: { padding: spacing.base, gap: spacing.base },
  card: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: rounded.md,
    padding: spacing.md,
  },
  cardTitle: {
    ...typography.headingSm,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
  },
  label: { ...typography.bodyMd, color: colors.textSecondary },
  value: { ...typography.bodyMdMedium, color: colors.textPrimary, maxWidth: '60%', textAlign: 'right' },
});
