/**
 * api/chat.ts
 * Implements Phase 3.5: Optimistic message send via WebSocket.
 */
import { database } from '@/db';
import MessageModel from '@/db/models/Message';
import { wsManager } from '@/lib/wsManager';
import { useAuthStore } from '@/store/authStore';
import { Q } from '@nozbe/watermelondb';

/** Simple local UUID generator for optimistic messages */
function generateLocalUuid(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export const chatApi = {
  /**
   * Sends a message optimistically:
   * 1. Inserts into WatermelonDB immediately with `sync_state: "pending"`
   * 2. Fires WS frame to server
   * 3. Sets a 10s timeout to mark as "failed" if no ack or broadcast is received
   */
  sendMessage: async (
    roomId: number,
    body: string,
    type: 'text' | 'image' | 'file' | 'video' = 'text',
    metadata: any = {}
  ): Promise<void> => {
    const auth = useAuthStore.getState().currentUser;
    if (!auth) return;

    const localUuid = generateLocalUuid();

    // 1. Insert locally as pending and update room
    await database.write(async () => {
      const now = Date.now();
      await database.get<MessageModel>('messages').create((msg) => {
        msg.localUuid = localUuid;
        msg.roomId = roomId;
        msg.senderId = auth.id;
        msg.type = type;
        msg.body = body;
        msg.metadata = typeof metadata === 'string' ? metadata : JSON.stringify(metadata);
        msg.syncState = 'pending';
        msg.timestamp = now;
      });

      const rooms = await database.get('rooms').query(Q.where('server_id', roomId)).fetch();
      if (rooms.length > 0) {
        await rooms[0].update((r: any) => {
          r.updatedAt = now;
        });
      }
    });

    // 2. Send over WebSocket
    if (type === 'text') {
      wsManager.send({
        type: 'chat_message',
        message: { room: roomId, type: 'text', body, local_uuid: localUuid }
      });
    } else {
      wsManager.send({
        type: 'chat_message',
        message: { room: roomId, type, metadata, local_uuid: localUuid }
      });
    }

    // 3. Setup 10-second failure timeout
    setTimeout(() => {
      database.write(async () => {
        const msgs = await database.get<MessageModel>('messages')
          .query(Q.where('local_uuid', localUuid))
          .fetch();
        
        if (msgs.length > 0 && msgs[0].syncState === 'pending') {
          console.warn(`[WS] Message ${localUuid} timed out — marking failed`);
          await msgs[0].update((m) => {
            m.syncState = 'failed';
          });
        }
      }).catch(e => console.error('[WS] Failed to mark message timeout', e));
    }, 10000);
  },

  /**
   * Retries a failed message send using the exact same local_uuid
   * to guarantee the backend deduplicates it if it was previously received.
   */
  retryMessage: async (localUuid: string): Promise<void> => {
    const msgs = await database.get<MessageModel>('messages')
      .query(Q.where('local_uuid', localUuid))
      .fetch();
    
    if (msgs.length === 0) return;
    const msg = msgs[0];
    
    // Set back to pending
    await database.write(async () => {
      await msg.update((m) => {
        m.syncState = 'pending';
      });
    });

    const parsedMeta = msg.metadata ? JSON.parse(msg.metadata) : {};

    if (msg.type === 'text') {
      wsManager.send({
        type: 'chat_message',
        message: { room: msg.roomId, type: 'text', body: msg.body || '', local_uuid: localUuid }
      });
    } else {
      wsManager.send({
        type: 'chat_message',
        message: { room: msg.roomId, type: msg.type as any, metadata: parsedMeta, local_uuid: localUuid }
      });
    }

    // Setup 10-second failure timeout again
    setTimeout(() => {
      database.write(async () => {
        const verifyMsgs = await database.get<MessageModel>('messages')
          .query(Q.where('local_uuid', localUuid))
          .fetch();
        
        if (verifyMsgs.length > 0 && verifyMsgs[0].syncState === 'pending') {
          await verifyMsgs[0].update((m) => {
            m.syncState = 'failed';
          });
        }
      }).catch(e => console.error('[WS] Failed to mark message timeout on retry', e));
    }, 10000);
  }
};
