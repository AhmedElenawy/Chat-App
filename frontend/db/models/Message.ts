import { Model } from '@nozbe/watermelondb';
import { field, text, relation } from '@nozbe/watermelondb/decorators';

export default class Message extends Model {
  static table = 'messages';

  @field('server_id') serverId: number | null;
  @text('local_uuid') localUuid: string;
  @field('room_id') roomId: number;
  @field('sender_id') senderId: number;
  @text('type') type: string;
  @text('body') body: string | null;
  @text('metadata') metadata: string;
  @field('timestamp') timestamp: number;
  @text('sync_state') syncState: string;

  @relation('rooms', 'room_id') room: any;
  @relation('users', 'sender_id') sender: any;
}
