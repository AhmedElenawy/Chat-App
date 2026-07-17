/**
 * api/rooms.ts — matches chat/views.py RoomView (DefaultRouter) exactly
 *
 * Routes (from chat/urls.py):
 *  GET    /rooms/
 *  POST   /rooms/
 *  GET    /rooms/{id}/
 *  DELETE /rooms/{id}/
 *  POST   /rooms/{id}/join/
 *  POST   /rooms/{id}/leave/
 *  POST   /rooms/{id}/add_remove_members/
 */
import client from './client';
import type { Room } from '@/types/api';
import { upsertRoomsFromApi } from '@/db/upsert';

export const roomsApi = {
  list: async (): Promise<Room[]> => {
    const { data } = await client.get<Room[]>('/rooms/');
    await upsertRoomsFromApi(data);
    return data;
  },

  get: async (id: number): Promise<Room> => {
    const { data } = await client.get<Room>(`/rooms/${id}/`);
    return data;
  },

  /** POST /rooms/ — multipart (image optional) */
  create: async (payload: {
    name: string;
    description: string;
    image?: { uri: string; name: string; type: string };
  }): Promise<Room> => {
    const form = new FormData();
    form.append('name', payload.name);
    form.append('description', payload.description);
    if (payload.image) form.append('image', payload.image as any);

    const { data } = await client.post<Room>('/rooms/', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    await upsertRoomsFromApi([data]);
    return data;
  },

  /** PATCH /rooms/{id}/ — multipart (name, description, image optional) */
  update: async (
    id: number,
    payload: {
      name?: string;
      description?: string;
      image?: { uri: string; name: string; type: string };
    }
  ): Promise<Room> => {
    const form = new FormData();
    if (payload.name !== undefined) form.append('name', payload.name);
    if (payload.description !== undefined) form.append('description', payload.description);
    if (payload.image) form.append('image', payload.image as any);

    const { data } = await client.patch<Room>(`/rooms/${id}/`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    await upsertRoomsFromApi([data]);
    return data;
  },

  join: async (id: number): Promise<void> => {
    await client.post(`/rooms/${id}/join/`);
  },

  leave: async (id: number): Promise<void> => {
    await client.post(`/rooms/${id}/leave/`);
  },

  /** DELETE /rooms/{id}/ → backend also sends WS event to all members */
  delete: async (id: number): Promise<void> => {
    await client.delete(`/rooms/${id}/`);
  },

  /**
   * POST /rooms/{id}/add_remove_members/
   * Body: { members_list: number[], action: "add" | "remove" }
   */
  manageMembers: async (
    id: number,
    memberIds: number[],
    action: 'add' | 'remove'
  ): Promise<void> => {
    await client.post(`/rooms/${id}/add_remove_members/`, {
      members_list: memberIds,
      action,
    });
  },
};
