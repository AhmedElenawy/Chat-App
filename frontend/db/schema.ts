import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'users',
      columns: [
        { name: 'server_id', type: 'number', isIndexed: true },
        { name: 'first_name', type: 'string', isOptional: true },
        { name: 'last_name', type: 'string', isOptional: true },
        { name: 'image', type: 'string', isOptional: true },
        { name: 'phone_number', type: 'string', isOptional: true },
        { name: 'description', type: 'string', isOptional: true },
      ],
    }),
    tableSchema({
      name: 'rooms',
      columns: [
        { name: 'server_id', type: 'number', isIndexed: true },
        { name: 'name', type: 'string' },
        { name: 'description', type: 'string' },
        { name: 'image_url', type: 'string', isOptional: true },
        { name: 'type', type: 'string' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'messages',
      columns: [
        { name: 'server_id', type: 'number', isOptional: true, isIndexed: true },
        { name: 'local_uuid', type: 'string', isIndexed: true },
        { name: 'room_id', type: 'number', isIndexed: true },
        { name: 'sender_id', type: 'number' },
        { name: 'type', type: 'string' },
        { name: 'body', type: 'string', isOptional: true },
        { name: 'metadata', type: 'string' }, // WatermelonDB stores JSON as strings, we parse in Model
        { name: 'timestamp', type: 'number', isIndexed: true },
        { name: 'sync_state', type: 'string' }, // 'pending' | 'synced' | 'failed'
      ],
    }),
    tableSchema({
      name: 'room_members',
      columns: [
        { name: 'room_id', type: 'number', isIndexed: true },
        { name: 'user_id', type: 'number', isIndexed: true },
      ],
    }),
    tableSchema({
      name: 'sync_state',
      columns: [
        { name: 'key', type: 'string', isIndexed: true },
        { name: 'value', type: 'string' },
      ],
    }),
  ],
});
