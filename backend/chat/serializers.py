from rest_framework import serializers
from authentication.models import User

from .models import Room, Message, FCMDevice, ChangeLog


class UserSerializer(serializers.ModelSerializer):
 
    class Meta:
        model = User
        fields = ('id', 'first_name', 'last_name', 'image', 'phone_number', 'description')

class RoomSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)
    name = serializers.CharField(required=False, allow_null=True)
    description = serializers.CharField(required=False, allow_null=True)
    type = serializers.CharField(required=False, allow_null=True, default='group')
    members = UserSerializer(many=True, read_only=True)

    class Meta:
        model = Room
        fields = ('id', 'name', 'description', 'image', 'type', 'members')

    
        
    def to_representation(self, instance):
        """
        WARNING: This method's private-room name/image resolution is viewer-relative (based on request.user).
        It must NOT be used for any payload shared with, or stored for, more than one user (e.g. broadcast/logging).
        Use BroadcastRoomSerializer for those purposes instead.
        """
        data = super().to_representation(instance)
        request = self.context.get('request')

        if data.get('type') == 'private' and request and hasattr(request, 'user') and request.user.is_authenticated:
            members = [m for m in instance.members.all() if m.id != request.user.id]

            other_member = members[0] if members else None


            if other_member:
                full_name = f"{other_member.first_name} {other_member.last_name}".strip()
                data['name'] = full_name if full_name else other_member.username

                if other_member.image:
                    data['image'] = request.build_absolute_uri(other_member.image.url)
                else:
                    data['image'] = None  
                    
        return data
        
class BroadcastRoomSerializer(RoomSerializer):
    def to_representation(self, instance):
        # Skip RoomSerializer's viewer-relative logic
        return super(RoomSerializer, self).to_representation(instance)

class MetadataSerializer(serializers.Serializer):
    url = serializers.URLField(required=False, allow_null=True)
    width = serializers.IntegerField(required=False, allow_null=True)
    height = serializers.IntegerField(required=False, allow_null=True)  
    filename = serializers.CharField(required=False, allow_null=True)
    size = serializers.IntegerField(required=False, allow_null=True)

class MessageSerializer(serializers.ModelSerializer):
    metadata = MetadataSerializer(default=dict, required=False, allow_null=True)
    sender = UserSerializer(read_only=True)
    class Meta:
        model = Message
        fields = ('id', 'room', 'sender', 'type', 'body', 'timestamp', 'metadata')
        read_only_fields = ['id','timestamp']

    def validate(self, data):
        type = data.get('type', Message.Choices.TEXT)
        metadata = data.get('metadata', {})
        body = (data.get('body') or '').strip()     
        data['body'] = body   
        if type == 'text':
            if not body:
                raise serializers.ValidationError("Text message cannot be empty.")
        elif type in ['file', 'image', 'video']:
            if not metadata:
                raise serializers.ValidationError("Metadata is required for file/image/video messages.")
            if not metadata.get('url'):
                raise serializers.ValidationError("URL is required for file/image/video messages.")
            if type == 'file':
                if not metadata.get('filename'):
                    raise serializers.ValidationError("Filename is required for file messages.")
                if not metadata.get('size'):
                    raise serializers.ValidationError("Size is required for file messages.")
            elif type == 'image':
                if not metadata.get('width'):
                    raise serializers.ValidationError("Width is required for image messages.")
                if not metadata.get('height'):
                    raise serializers.ValidationError("Height is required for image messages.")
        else:
            raise serializers.ValidationError(f"Invalid message type: {type}.")
        return data
    
    def create(self, validated_data):
        old_metadata = validated_data.pop('metadata', {})
        new_metadata = {k: v for k, v in old_metadata.items() if v is not None}
        validated_data['metadata'] = new_metadata
        return super().create(validated_data)
        


class AddMemberSerializer(serializers.Serializer):
    members_list = serializers.PrimaryKeyRelatedField(many=True, queryset=User.objects.all())


class AddFriendsSerializer(serializers.Serializer):
    Choices = (
        ('id', 'ID'),
        ('email', 'Email'),
        ('phone', 'Phone')
    )
    method = serializers.ChoiceField(choices=Choices, default='id')
    id = serializers.IntegerField(required=False, allow_null=True)
    email = serializers.EmailField(required=False, allow_null=True)
    phone = serializers.CharField(required=False, allow_null=True)

    def validate(self, data):
        method = data.get("method")
        id = data.get("id")
        email = data.get("email")
        phone = data.get("phone")

        if method == "id":
            if not id:
                raise serializers.ValidationError("id field is required")
            try:
                user = User.objects.get(id=id)
            except User.DoesNotExist:
                raise serializers.ValidationError("User with this id does not exist.")
        elif method == "email":
            if not email:
                raise serializers.ValidationError("email field is required")
            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                raise serializers.ValidationError("User with this email does not exist.")
        elif method == "phone":
            if not phone:
                raise serializers.ValidationError("phone field is required")
            try:
                user = User.objects.get(phone_number=phone)
            except User.DoesNotExist:
                raise serializers.ValidationError("User with this phone number does not exist.")
        else:
            raise serializers.ValidationError("Invalid method.")
        
        data["user"] = user

        return data
    
class FCMDeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = FCMDevice
        fields = ('registration_token', 'device_type')

class ChangeLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChangeLog
        fields = ("id",'model_type', 'object_id', 'room_id', 'change_type', 'payload')
