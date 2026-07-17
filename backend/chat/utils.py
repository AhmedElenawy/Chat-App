from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from django.core.cache import cache
from .tasks import send_push_notification
from .models import ChangeLog
from django.db import transaction
import copy
import logging

logger = logging.getLogger(__name__)


def notify_user(user_ids, payload):
    if isinstance(user_ids, int):
        user_ids = [user_ids]

    sync_meta = payload.get("sync_meta")

    if sync_meta:
        ChangeLog.objects.create(
            model_type=sync_meta.get("model"),
            object_id=sync_meta.get("object_id"),
            room_id=sync_meta.get("room_id"),
            change_type=sync_meta.get("action"),
            payload=sync_meta.get("record"),
            user_ids_affected=user_ids
        )

    def _send():
        # FCM shouldn't exceed 4kb so set serialized data to none and give it the useful data only
        fcm_payload = copy.deepcopy(payload)
        if "sync_meta" in fcm_payload:
            if "record" in fcm_payload["sync_meta"]:
                fcm_payload["sync_meta"]["record"] = None
            
            sync_meta_data = fcm_payload.get("sync_meta") or {}
            room_id = sync_meta_data.get("room_id")
            object_id = sync_meta_data.get("object_id")
            
            trimmed_event_data = {}
            if room_id:
                trimmed_event_data["room_id"] = room_id
            if object_id:
                trimmed_event_data["id"] = object_id
                trimmed_event_data["object_id"] = object_id
                
            fcm_payload["event_data"] = trimmed_event_data

        channel_layer = get_channel_layer()
        for user_id in user_ids:
            try:
                async_to_sync(channel_layer.group_send)(
                    f"user_{user_id}",
                    payload  # Send FULL payload via WebSockets
                )
            except Exception as e:
                logger.error(f"Failed to send websocket notification to user_{user_id}: {e}", exc_info=True)
                
            if not cache.get(f"user_online_{user_id}"):
                send_push_notification.delay(user_id, fcm_payload)


    transaction.on_commit(_send)



