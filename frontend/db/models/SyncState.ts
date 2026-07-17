import { Model } from '@nozbe/watermelondb';
import { text } from '@nozbe/watermelondb/decorators';

export default class SyncState extends Model {
  static table = 'sync_state';

  @text('key') key: string;
  @text('value') value: string;
}
