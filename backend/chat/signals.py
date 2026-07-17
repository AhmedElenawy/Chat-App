from django.db.models.signals import m2m_changed, post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model

# from .models import Room, DeletedRecord
from .models import Room, ChangeLog
from .serializers import UserSerializer, RoomSerializer, BroadcastRoomSerializer
from .utils import notify_user
from django.utils import timezone


User = get_user_model()

# handle membership notification for group chat
# listen to the intermediate model
@receiver(m2m_changed, sender=Room.members.through)
def membership_notification(sender, instance, action, pk_set,**kwargs):
    # sender is thwe intermediate model
    # instance is the room
    # action is the type of change:post_add, post_remove, post_clear
    # pk_set is the set of user ids
    if action in ["post_add", "post_remove", "post_clear"]:
        Room.objects.filter(id=instance.id).update(updated_at=timezone.now())

    if instance.type == 'private':
        return
    
    if action == "post_add":
        existing_users = list(instance.members.exclude(pk__in=pk_set).values_list('id', flat=True))
        effected_users = User.objects.filter(pk__in=pk_set)
        effected_users_data = UserSerializer(effected_users, many=True).data
        room_data = BroadcastRoomSerializer(instance).data
        
        new_members_payload = {
            'type': 'event_notification',
            'event': 'added_to_room',
            'event_data': {"room": room_data},
            'sync_meta': {
                'action': ChangeLog.ChangeType.UPDATE,
                'model': ChangeLog.ModelType.ROOM,
                'object_id': instance.id,
                'room_id': instance.id,
                'record': room_data
            }
        }
        
        
        notify_user(list(pk_set), new_members_payload)
        
        existing_members_payload = {
            'type': 'event_notification',
            'event': 'users_added_to_room',
            'event_data': {
                "room": room_data,
                "added_users": effected_users_data,
            },
            'sync_meta': {
                'action': ChangeLog.ChangeType.UPDATE,
                'model': ChangeLog.ModelType.ROOM,
                'object_id': instance.id,
                'room_id': instance.id,
                'record': room_data
            }
        }
        
        
        notify_user(existing_users, existing_members_payload)

    elif action == "post_remove":
        existing_users = list(instance.members.all().values_list('id', flat=True))
        
        
        removed_members_payload = {
            'type': 'event_notification',
            'event': 'removed_from_room',
            'event_data': {"room_id": instance.id},
            'sync_meta': {
                'action': ChangeLog.ChangeType.DELETE,
                'model': ChangeLog.ModelType.ROOM,
                'object_id': instance.id,
                'room_id': instance.id,
                'record': None
            }
        }
        notify_user(list(pk_set), removed_members_payload)
        
        if existing_users:
            room_data = BroadcastRoomSerializer(instance).data
            existing_members_payload = {
                'type': 'event_notification',
                'event': 'users_removed_from_room',
                'event_data': {
                    "room_id": instance.id,
                    "removed_users": list(pk_set)
                },
                'sync_meta': {
                    'action': ChangeLog.ChangeType.UPDATE,
                    'model': ChangeLog.ModelType.ROOM,
                    'object_id': instance.id,
                    'room_id': instance.id,
                    'record': room_data
                }
            }
            
            notify_user(existing_users, existing_members_payload)


@receiver(post_save, sender=Room)
def room_notification(sender, instance, created, **kwargs):
    if instance.type == 'private' or created:
        return
    room_data = BroadcastRoomSerializer(instance).data
    member_ids = list(instance.members.all().values_list('id', flat=True))
    
    
    payload = {
        'type': 'event_notification',
        'event': 'room_updated',
        'event_data': {"room": room_data},
        'sync_meta': {
            'action': ChangeLog.ChangeType.UPDATE,
            'model': ChangeLog.ModelType.ROOM,
            'object_id': instance.id,
            'room_id': instance.id,
            'record': room_data
        }
    }
    
    notify_user(member_ids, payload)

        