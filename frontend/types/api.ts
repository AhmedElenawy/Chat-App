/**
 * types/api.ts
 * Single source of truth — every type matches the real Django backend exactly.
 * Derived from: authentication/serializers.py, chat/serializers.py,
 *               chat/consumers.py, chat/models.py
 */

// ─── Auth ─────────────────────────────────────────────────────────────────────

/** ProfileSerializer: fields = id, first_name, last_name, description, image, phone_number */
export interface Profile {
  id: number;
  username: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  description: string | null;
  image: string | null;        // absolute URL or null
  phone_number: string | null;
}

/** TokenObtainPair response */
export interface TokenPair {
  access: string;
  refresh: string;
}

/** POST /auth/google/ response */
export interface GoogleAuthResponse extends TokenPair {
  is_new_user: boolean;
  message: string;
}

/** POST /users/register/ response */
export interface RegisterResponse {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
}

/** OTP purpose values */
export type OtpPurpose = 'account_activation' | 'password_reset';

// ─── Room ─────────────────────────────────────────────────────────────────────

/**
 * RoomSerializer: fields = id, name, description, image, type
 * NOTE: For type='private' the backend overrides name/image with the
 *       other member's data inside to_representation() — no frontend logic needed.
 */
export interface Room {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  type: 'group' | 'private';
  members: MsgSender[];
  last_message_time?: string | null;
}

// ─── Messages ─────────────────────────────────────────────────────────────────

export type MessageType = 'text' | 'image' | 'file' | 'video';

/** UserSerializer: fields = id, first_name, last_name, image, phone_number, description */
export interface MsgSender {
  id: number;
  first_name: string | null;
  last_name: string | null;
  image: string | null;
  phone_number: string | null;
  description: string | null;
}

/** MetadataSerializer */
export interface MsgMetadata {
  url?: string | null;
  width?: number | null;
  height?: number | null;
  filename?: string | null;
  size?: number | null;
}

/** MessageSerializer: fields = id, room, sender, type, body, timestamp, metadata */
export interface Message {
  id: number;
  room: number;
  sender: MsgSender;
  type: MessageType;
  body: string | null;
  timestamp: string;   // ISO 8601
  metadata: MsgMetadata;
  local_uuid?: string;
}

/** Cursor-paginated list (MessagePagination) */
export interface CursorPage<T> {
  next: string | null;
  previous: string | null;
  results: T[];
}

// ─── Friends ──────────────────────────────────────────────────────────────────

/** UserSerializer (same as MsgSender but used for friends list) */
export type FriendUser = MsgSender;

// ─── Media ────────────────────────────────────────────────────────────────────

export interface MediaMetadata {
  url: string;
  width: number | null;
  height: number | null;
  filename: string;
  size: number;
}

export interface MediaUploadResponse {
  metadata: MediaMetadata;
}

// ─── WebSocket — inbound (server → client) ────────────────────────────────────
// All shapes confirmed from chat/consumers.py

/** Server confirmed our message was saved */
export interface WsAck {
  type: 'ack';
  message_id: number;
  local_uuid?: string;
}

/** New message broadcast to all room members */
export interface WsChatMessage {
  type: 'chat_message';
  message: Message;
}

/**
 * event_notification() handler sends:
 * { type: "notification", action: event, data: event_data }
 */
export interface WsNotification {
  type: 'notification';
  action: 
    | 'friend_request' 
    | 'friend_delete' 
    | 'delete_room' 
    | 'delete_message' 
    | 'update_message'
    | 'added_to_room'
    | 'users_added_to_room'
    | 'removed_from_room'
    | 'users_removed_from_room'
    | 'room_updated';
  data: Record<string, any>;
}

export interface WsError {
  type: 'error';
  error: any;
}

export type WsInbound = WsAck | WsChatMessage | WsNotification | WsError;

// ─── WebSocket — outbound (client → server) ───────────────────────────────────

export interface WsPing {
  type: 'ping';
}

export interface WsSendText {
  type: 'chat_message';
  message: { room: number; type: 'text'; body: string; local_uuid: string };
}

export interface WsSendMedia {
  type: 'chat_message';
  message: { room: number; type: 'image' | 'file' | 'video'; metadata: MediaMetadata; local_uuid: string };
}

export type WsOutbound = WsPing | WsSendText | WsSendMedia;
