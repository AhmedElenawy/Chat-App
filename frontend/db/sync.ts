import { Q } from '@nozbe/watermelondb';
import { database } from './index';
import Room from './models/Room';
import Message from './models/Message';
import { upsertRoomsFromApi, upsertMessagesFromApi } from './upsert';

export interface ChangeLogRow {
  id: number;
  model_type: 'room' | 'message';
  object_id: number;
  room_id: number;
  change_type: 'create' | 'update' | 'delete';
  payload: any | null;
  user_ids_affected: number[];
  created_at: string;
}

export async function applyChangeLog(row: ChangeLogRow, customDb = database): Promise<void> {
  if (row.model_type === 'room') {
    if (row.change_type === 'delete') {
      await customDb.write(async () => {
        const roomsCollection = customDb.get<Room>('rooms');
        const existingRooms = await roomsCollection.query(Q.where('server_id', row.object_id)).fetch();
        if (existingRooms[0]) await existingRooms[0].destroyPermanently();
      });
      return;
    }

    const p = row.payload;
    if (!p) return;

    if (row.change_type === 'create' || row.change_type === 'update') {
      // Reuse upsert API to properly handle user normalization and room_members batching
      await upsertRoomsFromApi([p]);
      return;
    }
  } else if (row.model_type === 'message') {
    if (row.change_type === 'delete') {
      await customDb.write(async () => {
        const messagesCollection = customDb.get<Message>('messages');
        const existingMessages = await messagesCollection.query(Q.where('server_id', row.object_id)).fetch();
        const existing = existingMessages[0];
        if (existing) await existing.destroyPermanently();
      });
      return;
    }

    const p = row.payload;
    if (!p) return;

    if (row.change_type === 'create' || row.change_type === 'update') {
      await upsertMessagesFromApi([p], row.room_id);
    }
  }
}
