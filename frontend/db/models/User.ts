import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export default class User extends Model {
  static table = 'users';

  @field('server_id') serverId: number;
  @text('first_name') firstName: string | null;
  @text('last_name') lastName: string | null;
  @text('image') image: string | null;
  @text('phone_number') phoneNumber: string | null;
  @text('description') description: string | null;
}
