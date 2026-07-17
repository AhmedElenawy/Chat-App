/**
 * api/sync.ts — matches chat/views.py SyncView
 *
 * Route: GET /sync/
 */
import client from './client';
import { applyChangeLog, ChangeLogRow } from '@/db/sync';
import { database } from '@/db';
import { useConnectionStore } from '@/store/connectionStore';
import SyncState from '@/db/models/SyncState';
import { messagesApi } from './messages';
import { Q } from '@nozbe/watermelondb';
import Room from '@/db/models/Room';
import { roomsApi } from './rooms';

export interface SyncResponse {
  results: ChangeLogRow[];
  last_id: number;
  has_next: boolean;
}

export const syncApi = {
  /**
   * Pulls the sync log starting from the saved cursor.
   * On success, applies changes and updates cursor.
   * On 500 fallback, triggers a per-room degraded re-fetch.
   */
  pull: async (): Promise<void> => {
    try {
      // 1. Get the current cursor from DB
      const syncStateCollection = database.get<SyncState>('sync_state');
      const cursorRecords = await syncStateCollection.query(Q.where('key', 'sync_cursor')).fetch();
      const cursor = cursorRecords.length > 0 ? cursorRecords[0].value : null;

      const isInitialSync = !cursor;

      if (isInitialSync) {
        // Fetch current state of rooms (and their members) to seed the database
        await roomsApi.list();
      }

      let currentLastId = cursor;
      let hasNext = true;

      // 2. Iterate pages
      while (hasNext) {
        const url = currentLastId ? `/sync/?last_id=${currentLastId}` : '/sync/';
        const { data } = await client.get<SyncResponse>(url);
        
        // Apply rows only if it's not the initial sync.
        // On initial sync, we rely on roomsApi.list() and lazy message fetching.
        if (!isInitialSync) {
          for (const row of data.results) {
            await applyChangeLog(row);
          }
        }

        if (data.last_id) {
          currentLastId = data.last_id.toString();
        }
        hasNext = data.has_next;
      }

      // 3. Save the final cursor (last_id)
      if (currentLastId) {
        await database.write(async () => {
          if (cursorRecords.length > 0) {
            await cursorRecords[0].update((record) => {
              record.value = currentLastId!;
            });
          } else {
            await syncStateCollection.create((record) => {
              record.key = 'sync_cursor';
              record.value = currentLastId!;
            });
          }
        });
      }

    } catch (error: any) {
      if (error?.response?.status === 500) {
        // Structured logging around sync gaps
        console.warn('[Sync] /sync/ returned 500. Falling back to degraded mode (per-room fetch).', JSON.stringify({
          cursor: undefined, // Handled below with query
          errorCode: 500,
          timestamp: new Date().toISOString(),
        }));
        useConnectionStore.getState().setStatus('degraded');
        await syncApi.fallbackDegradedFetch();
      } else {
        console.warn('[Sync] /sync/ failed.', JSON.stringify({
          errorCode: error?.response?.status || 'NetworkError',
          timestamp: new Date().toISOString(),
          message: error.message,
        }));
        throw error;
      }
    }
  },

  /**
   * Degraded mode: loop through all local rooms and fetch their latest messages.
   */
  fallbackDegradedFetch: async (): Promise<void> => {
    const rooms = await database.get<Room>('rooms').query().fetch();
    
    // We only fetch the first page for each room to repair immediate gaps.
    // Full pagination requires the UI flatlist scroll.
    for (const room of rooms) {
      try {
        await messagesApi.list(room.serverId, null); 
      } catch (e) {
        console.error(`[Sync] Degraded fetch failed for room ${room.serverId}`, e);
      }
    }
  }
};
