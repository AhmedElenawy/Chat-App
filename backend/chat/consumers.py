import json
from django.shortcuts import get_object_or_404

from channels.generic.websocket import AsyncWebsocketConsumer
from django.utils import timezone
from django.db import transaction

from .models import Room, Message, ChangeLog
from .serializers import MessageSerializer
from .tasks import send_push_notification

from asgiref.sync import sync_to_async
from django.core.cache import cache


class NotificationConsumer(AsyncWebsocketConsumer):
    
    async def connect(self):
        self.user = self.scope['user']
        if self.user.is_anonymous:
            await self.close(code=4001) 
            return
        self.user_group_name = f"user_{self.user.id}"

        await self.channel_layer.group_add(
            self.user_group_name, self.channel_name
        )
        # there is edge case her to be handle
        #  if user login with many devices
        await cache.aset(f"user_online_{self.user.id}", True, timeout=60)
        await self.accept()
        
    async def disconnect(self, close_code):
        if hasattr(self, 'user_group_name'):
            await self.channel_layer.group_discard(
                    self.user_group_name, self.channel_name
                )
        # Removed cache.adelete() so multi-device connections don't drop offline instantly.
        # It relies on natural 60s TTL from the ping refresh.
        
    @sync_to_async
    def create_message(self, data):
        serializer = MessageSerializer(data=data)
        if not serializer.is_valid():
            return None, None, serializer.errors

        with transaction.atomic():
            instance = serializer.save(sender=self.user)

            Room.objects.filter(id=instance.room.id).update(updated_at=timezone.now())
            # perform the query not lazy
            member_ids = list(instance.room.members.values_list('id', flat=True))
            message_data = MessageSerializer(instance).data
            local_uuid = data.get('local_uuid')
            if local_uuid:
                message_data['local_uuid'] = local_uuid
            ChangeLog.objects.create(
                model_type=ChangeLog.ModelType.MESSAGE, 
                object_id=instance.id, 
                room_id=instance.room.id,
                change_type=ChangeLog.ChangeType.CREATE, 
                payload=message_data, 
                user_ids_affected=member_ids
            )
        return message_data, member_ids, None
        

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
        except (json.JSONDecodeError, TypeError):
            await self.send(text_data=json.dumps({"error": "Invalid JSON"}))
            return
        if data.get('type') == 'ping':
            await cache.aset(f"user_online_{self.user.id}", True, timeout=60)
            await self.send(text_data=json.dumps({"type": "pong"}))
            return

        if data.get('type') != 'chat_message' or not data.get('message'):
            await self.send(text_data=json.dumps({"error": "Invalid message format"}))
            return

        message, member_ids, error = await self.create_message(data.get('message'))
        if error:
            await self.send(text_data=json.dumps({"error": error}))
            return

        if not message:
            return

        local_uuid = data.get('message', {}).get('local_uuid')
        
        ack_payload = {
            "type": "ack",
            "message_id": message.get('id'),
        }
        if local_uuid:
            ack_payload["local_uuid"] = local_uuid

        await self.send(text_data=json.dumps(ack_payload))

        for member_id in member_ids:
            await self.channel_layer.group_send(
                f"user_{member_id}",
                {"type": "chat_message", "message": message}
            )

            if member_id == self.user.id:
                continue
            is_online = await cache.aget(f"user_online_{member_id}")
            if not is_online:
                payload = {
                    'type': f'Message from {self.user.first_name}', 
                    'event': 'Tap to view your new message.',
                    'event_data': {
                        "message": message
                    }
                }
                await sync_to_async(send_push_notification.delay)(member_id, payload)

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            "type": event['type'],
            "message": event['message']
        }))

    async def event_notification(self, event):
        await self.send(text_data=json.dumps({
            "type": "notification", 
            "action": event['event'], 
            "data": event.get('event_data', {}) 
        }))
        

        

        