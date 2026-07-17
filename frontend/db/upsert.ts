import { database } from './index';
import { Q } from '@nozbe/watermelondb';
import type Room from './models/Room';
import type MessageModel from './models/Message';
import type User from './models/User';
import type RoomMember from './models/RoomMember';
import type { Room as ApiRoom, Message as ApiMessage, MsgSender } from '@/types/api';

async function prepareUsers(users: MsgSender[]) {
  const usersCollection = database.get<User>('users');
  const userIds = users.map(u => u.id);
  const existing = await usersCollection.query(Q.where('server_id', Q.oneOf(userIds))).fetch();
  const existingMap = new Map(existing.map(u => [u.serverId, u]));
  
  // Deduplicate users to avoid multiple creates/updates for the same user in one batch
  const uniqueUsers = Array.from(new Map(users.map(u => [u.id, u])).values());

  return uniqueUsers.map(u => {
    const ex = existingMap.get(u.id);
    if (ex) {
      return ex.prepareUpdate(user => {
        user.firstName = u.first_name;
        user.lastName = u.last_name;
        user.image = u.image;
        user.phoneNumber = u.phone_number;
        user.description = u.description;
      });
    }
    return usersCollection.prepareCreate(user => {
      user.serverId = u.id;
      user.firstName = u.first_name;
      user.lastName = u.last_name;
      user.image = u.image;
      user.phoneNumber = u.phone_number;
      user.description = u.description;
    });
  });
}

export async function upsertRoomsFromApi(apiRooms: ApiRoom[]): Promise<void> {
  await database.write(async () => {
    const roomsCollection = database.get<Room>('rooms');
    const membersCollection = database.get<RoomMember>('room_members');

    const usersToUpsert = apiRooms.flatMap(r => r.members);
    const userBatches = await prepareUsers(usersToUpsert);

    const existingRooms = await roomsCollection.query(Q.where('server_id', Q.oneOf(apiRooms.map(r => r.id)))).fetch();
    const existingRoomMap = new Map(existingRooms.map(r => [r.serverId, r]));

    const roomBatches = apiRooms.map(p => {
      const ex = existingRoomMap.get(p.id);
      if (ex) {
        return ex.prepareUpdate(room => {
          room.name = p.name;
          room.description = p.description || '';
          room.imageUrl = p.image || null;
          room.type = p.type;
        });
      }
      return roomsCollection.prepareCreate(room => {
        room.serverId = p.id;
        room.name = p.name;
        room.description = p.description || '';
        room.imageUrl = p.image || null;
        room.type = p.type;
        room.updatedAt = Date.now();
      });
    });

    // We also need to recreate room_members
    const roomIds = apiRooms.map(r => r.id);
    const existingMembers = await membersCollection.query(Q.where('room_id', Q.oneOf(roomIds))).fetch();
    const membersToDelete = existingMembers.map(m => m.prepareDestroyPermanently());
    
    const membersToCreate = apiRooms.flatMap(room => 
      room.members.map(member => 
        membersCollection.prepareCreate(m => {
          m.roomId = room.id;
          m.userId = member.id;
        })
      )
    );

    await database.batch(...userBatches, ...roomBatches, ...membersToDelete, ...membersToCreate);
  });
}

export async function upsertMessagesFromApi(apiMessages: ApiMessage[], roomId: number): Promise<void> {
  await database.write(async () => {
    const messagesCollection = database.get<MessageModel>('messages');

    const usersToUpsert = apiMessages.map(m => m.sender);
    const userBatches = await prepareUsers(usersToUpsert);

    const localUuids = apiMessages.map(m => m.local_uuid).filter(Boolean) as string[];

    const existingMessages = await messagesCollection.query(
      Q.or(
        Q.where('server_id', Q.oneOf(apiMessages.map(m => m.id))),
        Q.where('local_uuid', Q.oneOf(localUuids))
      )
    ).fetch();

    const existingMsgMap = new Map(existingMessages.map(m => [m.serverId, m]));
    const existingByLocalUuid = new Map(existingMessages.map(m => [m.localUuid, m]));

    const messageBatches = apiMessages.map(p => {
      const ex = existingMsgMap.get(p.id) || (p.local_uuid ? existingByLocalUuid.get(p.local_uuid) : undefined);
      
      if (ex) {
        return ex.prepareUpdate(msg => {
          msg.serverId = p.id;
          msg.body = p.body || '';
          msg.metadata = p.metadata ? JSON.stringify(p.metadata) : '{}';
          msg.syncState = 'synced';
        });
      }
      return messagesCollection.prepareCreate(msg => {
        msg.serverId = p.id;
        msg.roomId = roomId;
        msg.senderId = p.sender.id;
        msg.type = p.type;
        msg.body = p.body || '';
        msg.metadata = p.metadata ? JSON.stringify(p.metadata) : '{}';
        msg.timestamp = new Date(p.timestamp).getTime();
        msg.syncState = 'synced';
        msg.localUuid = p.local_uuid || `rest-${p.id}`;
      });
    });

    const roomBatches: any[] = [];
    if (apiMessages.length > 0) {
      const latestTimestamp = Math.max(...apiMessages.map(m => new Date(m.timestamp).getTime()));
      const roomsCollection = database.get<Room>('rooms');
      const rooms = await roomsCollection.query(Q.where('server_id', roomId)).fetch();
      if (rooms.length > 0 && latestTimestamp > rooms[0].updatedAt) {
        roomBatches.push(
          rooms[0].prepareUpdate(r => {
            r.updatedAt = latestTimestamp;
          })
        );
      }
    }

    await database.batch(...userBatches, ...messageBatches, ...roomBatches);
  });
}
