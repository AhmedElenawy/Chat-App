import { Model } from '@nozbe/watermelondb';
import { field, text, children } from '@nozbe/watermelondb/decorators';
import type Message from './Message';
import type RoomMember from './RoomMember';

export default class Room extends Model {
  static table = 'rooms';

  @field('server_id') serverId: number;
  @text('name') name: string;
  @text('description') description: string;
  @text('image_url') imageUrl: string | null;
  @text('type') type: string;
  @field('updated_at') updatedAt: number;

  @children('messages') messages: any; // Relation to messages
  @children('room_members') members: any; // Relation to room_members
}
