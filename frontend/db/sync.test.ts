import { Database, Q } from '@nozbe/watermelondb';
import LokiJSAdapter from '@nozbe/watermelondb/adapters/lokijs';
import { schema } from './schema';
import Room from './models/Room';
import Message from './models/Message';
import RoomMember from './models/RoomMember';
import SyncState from './models/SyncState';

jest.mock('./index', () => ({ database: {} }));

import { applyChangeLog, ChangeLogRow } from './sync';

describe('ChangeLog Reducer (applyChangeLog)', () => {
  let db: Database;

  beforeEach(() => {
    const adapter = new LokiJSAdapter({
      schema,
      useWebWorker: false,
      useIncrementalIndexedDB: false,
    });
    db = new Database({
      adapter,
      modelClasses: [Room, Message, RoomMember, SyncState],
    });
  });

  const baseDate = new Date('2023-01-01T10:00:00Z');
  const newerDate = new Date('2023-01-01T11:00:00Z');
  const staleDate = new Date('2023-01-01T09:00:00Z');

  it('1. create room (first time)', async () => {
    const row: ChangeLogRow = {
      id: 1,
      model_type: 'room',
      object_id: 101,
      room_id: 101,
      change_type: 'create',
      user_ids_affected: [1],
      created_at: baseDate.toISOString(),
      payload: {
        id: 101,
        name: 'Test Room',
        description: 'Desc',
        type: 'group',
        updated_at: baseDate.toISOString(),
      },
    };

    await applyChangeLog(row, db);
    const rooms = await db.get<Room>('rooms').query(Q.where('server_id', 101)).fetch();
    expect(rooms.length).toBe(1);
    expect(rooms[0].name).toBe('Test Room');
  });

  it('2. create room (duplicate — must not insert twice)', async () => {
    const row: ChangeLogRow = {
      id: 2,
      model_type: 'room',
      object_id: 102,
      room_id: 102,
      change_type: 'create',
      user_ids_affected: [1],
      created_at: baseDate.toISOString(),
      payload: {
        id: 102,
        name: 'Room 2',
        description: '',
        type: 'private',
        updated_at: baseDate.toISOString(),
      },
    };

    await applyChangeLog(row, db);
    // Apply exact same create again
    await applyChangeLog(row, db);
    const rooms = await db.get<Room>('rooms').query(Q.where('server_id', 102)).fetch();
    expect(rooms.length).toBe(1); // Should not have duplicated
  });

  it('3. update room (newer updated_at — must apply)', async () => {
    // Setup initial room
    await db.write(async () => {
      await db.get<Room>('rooms').create((r) => {
        r.serverId = 103;
        r.name = 'Old Name';
        r.description = '';
        r.type = 'group';
        r.updatedAt = baseDate.getTime();
      });
    });

    const row: ChangeLogRow = {
      id: 3,
      model_type: 'room',
      object_id: 103,
      room_id: 103,
      change_type: 'update',
      user_ids_affected: [1],
      created_at: newerDate.toISOString(),
      payload: {
        id: 103,
        name: 'New Name',
        description: 'New Desc',
        type: 'group',
        updated_at: newerDate.toISOString(),
      },
    };

    await applyChangeLog(row, db);
    const rooms = await db.get<Room>('rooms').query(Q.where('server_id', 103)).fetch();
    expect(rooms[0].name).toBe('New Name');
  });

  it('4. update room (stale updated_at — must skip)', async () => {
    // Setup initial room with newer date
    await db.write(async () => {
      await db.get<Room>('rooms').create((r) => {
        r.serverId = 104;
        r.name = 'Current Name';
        r.description = '';
        r.type = 'group';
        r.updatedAt = baseDate.getTime();
      });
    });

    const row: ChangeLogRow = {
      id: 4,
      model_type: 'room',
      object_id: 104,
      room_id: 104,
      change_type: 'update',
      user_ids_affected: [1],
      created_at: staleDate.toISOString(),
      payload: {
        id: 104,
        name: 'Stale Name', // Should not apply
        description: '',
        type: 'group',
        updated_at: staleDate.toISOString(),
      },
    };

    await applyChangeLog(row, db);
    const rooms = await db.get<Room>('rooms').query(Q.where('server_id', 104)).fetch();
    expect(rooms[0].name).toBe('Current Name'); // Name remains old
  });

  it('5. delete room', async () => {
    await db.write(async () => {
      await db.get<Room>('rooms').create((r) => {
        r.serverId = 105;
        r.name = 'To Delete';
        r.description = '';
        r.type = 'group';
        r.updatedAt = baseDate.getTime();
      });
    });

    const row: ChangeLogRow = {
      id: 5,
      model_type: 'room',
      object_id: 105,
      room_id: 105,
      change_type: 'delete',
      user_ids_affected: [1],
      created_at: baseDate.toISOString(),
      payload: null,
    };

    await applyChangeLog(row, db);
    const rooms = await db.get<Room>('rooms').query(Q.where('server_id', 105)).fetch();
    expect(rooms.length).toBe(0);
  });

  it('6. delete message (payload is null)', async () => {
    // Setup room and message
    await db.write(async () => {
      await db.get<Room>('rooms').create((r) => {
        r.serverId = 200;
        r.name = 'Room';
        r.description = '';
        r.type = 'group';
        r.updatedAt = baseDate.getTime();
      });
      await db.get<Message>('messages').create((m) => {
        m.serverId = 300;
        m.localUuid = 'uuid-123';
        m.roomId = 200;
        m.senderId = 1;
        m.type = 'text';
        m.body = 'Hello';
        m.metadata = '{}';
        m.timestamp = baseDate.getTime();
        m.syncState = 'synced';
      });
    });

    const row: ChangeLogRow = {
      id: 6,
      model_type: 'message',
      object_id: 300,
      room_id: 200,
      change_type: 'delete',
      user_ids_affected: [1],
      created_at: baseDate.toISOString(),
      payload: null,
    };

    await applyChangeLog(row, db);
    const messages = await db.get<Message>('messages').query(Q.where('server_id', 300)).fetch();
    expect(messages.length).toBe(0);
  });
});
