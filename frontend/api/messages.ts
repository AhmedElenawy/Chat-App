/**
 * api/messages.ts — matches chat/views.py MessagesViewSet exactly
 *
 * Routes (from chat/urls.py):
 *  GET    /rooms/{room_id}/messages/           → cursor-paginated, ordered -timestamp
 *  PATCH  /rooms/{room_id}/messages/{id}/      → returns event_notification envelope
 *  DELETE /rooms/{room_id}/messages/{id}/      → returns event_notification envelope
 */
import client from './client';
import type { Message, CursorPage } from '@/types/api';
import { upsertMessagesFromApi } from '@/db/upsert';

export const messagesApi = {
  /** GET /rooms/{roomId}/messages/?cursor=… */
  list: async (roomId: number, cursor: string | null): Promise<CursorPage<Message>> => {
    const params = cursor ? { cursor } : {};
    const { data } = await client.get<CursorPage<Message>>(
      `/rooms/${roomId}/messages/`,
      { params }
    );
    await upsertMessagesFromApi(data.results, roomId);
    return data;
  },

  /**
   * PATCH /rooms/{roomId}/messages/{id}/
   * Only text body can be updated.
   * Response is an event_notification envelope — we extract the message from it.
   */
  update: async (roomId: number, id: number, body: string): Promise<Message> => {
    const { data } = await client.patch<{ event_data: { message: Message } }>(
      `/rooms/${roomId}/messages/${id}/`,
      { body, type: 'text' }
    );
    return data.event_data.message;
  },

  /** DELETE /rooms/{roomId}/messages/{id}/ */
  delete: async (roomId: number, id: number): Promise<void> => {
    await client.delete(`/rooms/${roomId}/messages/${id}/`);
  },
};
