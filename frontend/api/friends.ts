/**
 * api/friends.ts — matches chat/views.py FriendsView + FriendDeleteView exactly
 *
 * Routes:
 *  GET    /friends/           → UserSerializer[]
 *  POST   /friends/           → AddFriendsSerializer: { method, id|email|phone }
 *  DELETE /friends/{pk}/delete/
 */
import client from './client';
import type { FriendUser } from '@/types/api';

export const friendsApi = {
  list: async (): Promise<FriendUser[]> => {
    const { data } = await client.get<FriendUser[]>('/friends/');
    return data;
  },

  /**
   * POST /friends/
   * AddFriendsSerializer: method = 'id' | 'email' | 'phone'
   * Send only the relevant field alongside method.
   */
  add: async (method: 'id' | 'email' | 'phone', value: string | number): Promise<void> => {
    await client.post('/friends/', { method, [method]: value });
  },

  /** DELETE /friends/{id}/delete/ */
  remove: async (friendId: number): Promise<void> => {
    try {
      await client.delete(`/friends/${friendId}/delete/`);
    } catch (error: any) {
      if (error?.response?.status !== 404) {
        throw error; // Treat 404 as idempotent success, rethrow others
      }
    }
  },
};
