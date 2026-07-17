from django.shortcuts import get_object_or_404
from django.db import transaction
from django.db.models import Count, Prefetch, prefetch_related_objects
from django.core.cache import cache
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.core.files.images import get_image_dimensions 
from django.core.files.storage import default_storage
from requests import get
from rest_framework.views import APIView
from rest_framework import generics, mixins, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import serializers
from rest_framework import status

from authentication.models import User
from .serializers import (RoomSerializer, MessageSerializer,
                           AddMemberSerializer,UserSerializer,
                           AddFriendsSerializer, FCMDeviceSerializer,
                           ChangeLogSerializer, BroadcastRoomSerializer)
from .permissions import IsSenderOrReadOnly
# from .models import Room, Message, FCMDevice, DeletedRecord
from .models import Room, Message, FCMDevice, ChangeLog
from .pagination import MessagePagination, ChangeLogPagination
from .utils import notify_user

class SyncView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    pagination_class = ChangeLogPagination
    serializer_class = ChangeLogSerializer

    def get_queryset(self):
        # Fix: removed erroneous `request` positional arg — DRF calls get_queryset()
        # with no arguments; use self.request instead.
        return ChangeLog.objects.filter(
            user_ids_affected__contains=[self.request.user.id]
        ).order_by('id')




class RoomView(viewsets.ModelViewSet): 
    serializer_class = RoomSerializer
    permission_classes = [IsAuthenticated]
    # parser_classes = (MultiPartParser, FormParser)


    def get_queryset(self):
        if self.action == 'join':
            return Room.objects.all()
        return Room.objects.filter(
            members=self.request.user
            ).order_by('-updated_at').prefetch_related('members')
    
    def perform_create(self, serializer):
        with transaction.atomic():
            room = serializer.save()
            room.members.add(self.request.user)
            
            ChangeLog.objects.create(
                model_type=ChangeLog.ModelType.ROOM,
                object_id=room.id,
                room_id=room.id,
                change_type=ChangeLog.ChangeType.CREATE,
                payload=RoomSerializer(room, context={'request': self.request}).data,
                user_ids_affected=[self.request.user.id]
            )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        member_ids = list(instance.members.values_list('id', flat=True))
        room_id = instance.id

        payload = {
            'type': 'event_notification',
            'event': 'delete_room',
            'event_data': {
                "room_id": room_id,
                "user": UserSerializer(request.user).data
            },
            'sync_meta': {
                'action': ChangeLog.ChangeType.DELETE,
                'model': ChangeLog.ModelType.ROOM,
                'object_id': room_id,
                'room_id': room_id,
                'record': None
            }
        }

        with transaction.atomic():
            self.perform_destroy(instance)
            notify_user(member_ids, payload)
        
        return Response(payload, status=status.HTTP_200_OK)        
    
    @action(detail=True, methods=['post'], serializer_class=None, )
    def join(self, request, pk=None):
        room = self.get_object()
        with transaction.atomic():
            room.members.add(request.user)
        return Response({'message': 'Joined the room successfully.'}, status=200)
    @action(detail=True, methods=['post'], serializer_class=None)
    def leave(self, request, pk=None):
        room = self.get_object()
        with transaction.atomic():
            room.members.remove(request.user)
        return Response({'message': 'Left the room successfully.'}, status=200)
    @action(detail=True, methods=['post'], serializer_class=AddMemberSerializer)
    def add_remove_members(self, request, pk=None):
        room = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        members_list = serializer.validated_data["members_list"]
        
        req_action = request.data.get("action", "add") 

        with transaction.atomic():
            if req_action == "add":
                room.members.add(*members_list)
                return Response({'message': 'Members added successfully.'}, status=status.HTTP_200_OK)

            elif req_action == "remove":
                room.members.remove(*members_list)
                return Response({'message': 'Members removed successfully.'}, status=status.HTTP_200_OK)
            
        return Response({'error': 'Invalid action'}, status=status.HTTP_400_BAD_REQUEST)
    


class MessagesViewSet(mixins.ListModelMixin,
                      mixins.DestroyModelMixin,
                      mixins.UpdateModelMixin,
                      viewsets.GenericViewSet):
    
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated, IsSenderOrReadOnly]
    pagination_class = MessagePagination
    parser_classes = (MultiPartParser, FormParser, JSONParser)


    def get_queryset(self):
        room_id = self.kwargs.get('room_id')
        return Message.objects.filter(
            room_id=room_id, 
            room__members=self.request.user
        ).select_related('sender').order_by('-timestamp')
    

    
    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        message_id = instance.id
        room = instance.room
        member_ids = list(room.members.values_list('id', flat=True))

        payload = {
            'type': 'event_notification',
            'event': 'delete_message',
            'event_data': {
                "message_id": message_id,
                "user": UserSerializer(request.user).data,
                "room": BroadcastRoomSerializer(room).data
            },
            'sync_meta': {
                'action': ChangeLog.ChangeType.DELETE,
                'model': ChangeLog.ModelType.MESSAGE,
                'object_id': message_id,
                'room_id': room.id,
                'record': None
            }
        }

        with transaction.atomic():
            self.perform_destroy(instance)
            notify_user(member_ids, payload)
        
        return Response(payload, status=status.HTTP_200_OK)
        
    def update(self, request, *args, **kwargs):
        with transaction.atomic():
            # Fix: removed redundant outer self.get_object() — super().update() already
            # calls get_object() internally. Calling it twice ran permission checks and
            # DB queries twice inside the same transaction and left `instance` stale.
            # We now retrieve the updated instance from the serializer after the save.
            response = super().update(request, *args, **kwargs)
            # Re-fetch the (now-updated) instance from the serializer that super() used.
            updated_instance = self.get_serializer().instance
            if updated_instance is None:
                # Fallback: look it up by pk (should not normally be needed).
                updated_instance = self.get_object()
            room = updated_instance.room
            member_ids = list(room.members.values_list('id', flat=True))

            payload = {
                'type': 'event_notification',
                'event': 'update_message',
                'event_data': {
                    "user": UserSerializer(request.user).data,
                    "room": BroadcastRoomSerializer(room).data,
                    "message": response.data
                },
                'sync_meta': {
                    'action': ChangeLog.ChangeType.UPDATE,
                    'model': ChangeLog.ModelType.MESSAGE,
                    'object_id': updated_instance.id,
                    'room_id': room.id,
                    'record': response.data
                }
            }

            notify_user(member_ids, payload)

        return Response(payload, status=200)
        
    

class MediaUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'No file provided'}, status=400)
        try:
            width, height = get_image_dimensions(file)
        except:
            width, height = None, None
        file.seek(0)
        file_name = default_storage.save(f"chat_media/{file.name}", file)
        file_url = request.build_absolute_uri(default_storage.url(file_name))
        metadata = {
            'url': file_url,
            'width': width,
            'height': height,
            'filename': file.name,
            'size': file.size,
        }

        return Response({"metadata": metadata}, status=201)
    

class FriendsView(APIView):
    permission_classes = [IsAuthenticated]
                                                                                                                                                 
    def get(self, request):
        friends = request.user.friends.all()
        serializer = UserSerializer(friends, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = AddFriendsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        friend = serializer.validated_data["user"]

        
        with transaction.atomic():
            if request.user.room_members.filter(type='private', members=friend).exists():
                return Response({'error': 'Friend already exists'}, status=400)
            request.user.friends.add(friend)
            room = Room.objects.create(type='private')
            room.members.set([request.user, friend])
            friends_data = {
                "room": BroadcastRoomSerializer(room).data,
                "user": UserSerializer(request.user).data
            }

            payload =  {
                "type": "event_notification",
                "event": "friend_request",
                "event_data": friends_data,
                "sync_meta": {
                    "action": ChangeLog.ChangeType.CREATE,
                    "model": ChangeLog.ModelType.ROOM,
                    "object_id": room.id,
                    "room_id": room.id,
                    "record": friends_data["room"]
                }
            }

            notify_user([friend.id, request.user.id], payload)

        return Response(payload, status=200)
    
class FriendDeleteView(APIView):
    permission_classes = [IsAuthenticated]
    def delete(self, request, pk):
        print(f"FriendDeleteView called by {request.user.id} for pk={pk}")
        friend = get_object_or_404(User, pk=pk)
        
        is_friend = request.user.friends.filter(id=friend.id).exists()
        print(f"Is friend? {is_friend}")
        
        if not is_friend:
            print(f"All friends of {request.user.id}: {list(request.user.friends.values_list('id', flat=True))}")
            return Response({'error': 'Friend not found'}, status=404)
        # Fix: separate filters ensure Django creates TWO distinct INNER JOINs 
        # to correctly find a room that has BOTH users as members.
        room = Room.objects.filter(type='private', members=request.user).filter(members=friend).first()
        room_id = room.id if room else None

        friends_data = {
            "user": UserSerializer(request.user).data,
            "room_id": room_id
        }
        
        payload = {
            "type": "event_notification",
            "event": "friend_delete",
            "event_data": friends_data,
        }

        if room_id:
            payload["sync_meta"] = {
                "action": ChangeLog.ChangeType.DELETE,
                "model": ChangeLog.ModelType.ROOM,
                "object_id": room_id,
                "room_id": room_id,
                "record": None
            }

        with transaction.atomic():
            request.user.friends.remove(friend)
            if room:
                room.delete()
            notify_user([friend.id, request.user.id], payload)

        return Response(payload, status=200)



class FCMDeviceTokenView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        serializer = FCMDeviceSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        token = serializer.validated_data['registration_token']
        device_type = serializer.validated_data.get('device_type', 'android')

        device, created = FCMDevice.objects.update_or_create(
            registration_token=token,
            defaults={
                'user': request.user,
                'device_type': device_type,
                'is_active': True  
            }
        )
        
        return Response(
            {
                "message": "Device registered successfully", 
                "created": created
            }, 
            status=status.HTTP_200_OK
        )