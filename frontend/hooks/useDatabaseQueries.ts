import { useEffect, useState } from 'react';
import { database } from '@/db';
import Room from '@/db/models/Room';
import Message from '@/db/models/Message';
import { Q } from '@nozbe/watermelondb';
import { useQuery } from '@tanstack/react-query';
import { friendsApi } from '@/api/friends';

/**
 * Returns an observable list of rooms, ordered by updated_at (newest first).
 */
export function useRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);

  useEffect(() => {
    const subscription = database.collections
      .get<Room>('rooms')
      .query(Q.sortBy('updated_at', Q.desc))
      .observe()
      .subscribe((data) => setRooms(data));
    return () => subscription.unsubscribe();
  }, []);

  return rooms;
}

/**
 * Returns an observable list of messages for a specific room, ordered by timestamp (newest first).
 */
export function useMessages(roomId: number) {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const subscription = database.collections
      .get<Message>('messages')
      .query(
        Q.where('room_id', roomId),
        Q.sortBy('timestamp', Q.desc)
      )
      .observe()
      .subscribe((data) => setMessages(data));
    return () => subscription.unsubscribe();
  }, [roomId]);

  return messages;
}

/**
 * Returns a React Query wrapper for the friends list.
 * Since friends aren't currently managed in WatermelonDB per the schema,
 * this acts as our reactive data source for friends.
 */
export function useFriends() {
  return useQuery({
    queryKey: ['friends'],
    queryFn: friendsApi.list,
  });
}
