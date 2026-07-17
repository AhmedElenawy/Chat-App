import { Platform } from 'react-native';
import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from './schema';
import Room from './models/Room';
import Message from './models/Message';
import RoomMember from './models/RoomMember';
import SyncState from './models/SyncState';
import User from './models/User';

const adapter = new SQLiteAdapter({
  schema,
  jsi: true, /* Enable JSI for faster database access */
  onSetUpError: error => {
    console.error('Database setup failed', error);
  }
});

export const database = new Database({
  adapter,
  modelClasses: [Room, Message, RoomMember, SyncState, User],
});
