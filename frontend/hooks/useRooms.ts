import { useMutation, useQueryClient } from '@tanstack/react-query';
import { roomsApi } from '@/api/rooms';
import { upsertRoomsFromApi } from '@/db/upsert';
import { database } from '@/db';
import { Q } from '@nozbe/watermelondb';

export function useCreateRoom() {
  return useMutation({
    mutationFn: (p: Parameters<typeof roomsApi.create>[0]) => roomsApi.create(p),
    onSuccess: async (room) => {
      // Instantly add to WatermelonDB
      await upsertRoomsFromApi([room]);
    },
  });
}

export function useLeaveRoom() {
  return useMutation({
    mutationFn: (id: number) => roomsApi.leave(id),
    onSuccess: async (_, id) => {
      // Remove from local DB
      await database.write(async () => {
        const rooms = await database.collections.get('rooms').query(Q.where('server_id', id)).fetch();
        if (rooms[0]) await rooms[0].markAsDeleted();
      });
    },
  });
}

export function useDeleteRoom() {
  return useMutation({
    mutationFn: (id: number) => roomsApi.delete(id),
    onSuccess: async (_, id) => {
      // Remove from local DB
      await database.write(async () => {
        const rooms = await database.collections.get('rooms').query(Q.where('server_id', id)).fetch();
        if (rooms[0]) await rooms[0].markAsDeleted();
      });
    },
  });
}

export function useManageMembers() {
  return useMutation({
    mutationFn: ({ id, memberIds, action }: {
      id: number; memberIds: number[]; action: 'add' | 'remove';
    }) => roomsApi.manageMembers(id, memberIds, action),
    onSuccess: async (_, { id }) => {
      // We could trigger a fetch of the room from REST to update members instantly
      try {
        const updatedRoom = await roomsApi.get(id);
        await upsertRoomsFromApi([updatedRoom]);
      } catch (e) {
        // Ignore
      }
    },
  });
}
