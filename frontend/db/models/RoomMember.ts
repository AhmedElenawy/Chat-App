import { Model } from '@nozbe/watermelondb';
import { field, relation } from '@nozbe/watermelondb/decorators';

export default class RoomMember extends Model {
  static table = 'room_members';

  @field('room_id') roomId: number;
  @field('user_id') userId: number;

  @relation('rooms', 'room_id') room: any;
  @relation('users', 'user_id') user: any;
}
