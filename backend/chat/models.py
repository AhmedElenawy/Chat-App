from django.db import models
from authentication.models import User
from django.contrib.contenttypes.fields import GenericForeignKey, GenericRelation
from django.contrib.contenttypes.models import ContentType
from django.contrib.postgres.indexes import GinIndex

# Create your models here.
class Room(models.Model):
    class Choices(models.TextChoices):
        GROUP = 'group', 'Group'
        PRIVATE = 'private', 'Private'


    name = models.CharField(max_length=255)
    type = models.CharField(choices=Choices, default=Choices.GROUP, max_length=10)
    description = models.TextField()
    image = models.ImageField(upload_to='room_images', null=True, blank=True)
    members = models.ManyToManyField(User, related_name='room_members', blank=True)
    updated_at = models.DateTimeField(auto_now=True)
    
class Message(models.Model):
    class Choices(models.TextChoices):
        TEXT = 'text', 'Text'
        IMAGE = 'image', 'Image'
        FILE = 'file', 'File'
        VIDEO = 'video', 'Video'
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='room_messages')
    sender = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='user_messages')
    timestamp = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    type = models.CharField(choices=Choices, default=Choices.TEXT, max_length=10)
    body = models.TextField(null=True, blank=True)
    metadata = models.JSONField(null=True, blank=True, default=dict)

    def __str__(self):
        return f"{self.room.name} - {self.sender.username}"
    
    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['-timestamp', 'room']),
        ]
  
class FCMDevice(models.Model):
    DEVICE_TYPES = (
        ('android', 'Android'),
        ('ios', 'IOS'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='devices')
    registration_token = models.TextField(unique=True)
    device_type = models.CharField(max_length=10, choices=DEVICE_TYPES)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class ChangeLog(models.Model):
    class ModelType(models.TextChoices):
        ROOM = 'room', 'Room'
        MESSAGE = 'message', 'Message'

    class ChangeType(models.TextChoices):
        CREATE = 'create', 'Create'
        UPDATE = 'update', 'Update'
        DELETE = 'delete', 'Delete'

    id = models.BigAutoField(primary_key=True) 
    model_type = models.CharField(max_length=10, choices=ModelType.choices)
    object_id = models.IntegerField()
    room_id = models.IntegerField(db_index=True)
    change_type = models.CharField(max_length=10, choices=ChangeType.choices)
    payload = models.JSONField(null=True) 
    user_ids_affected = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['id']),
            GinIndex(fields=['user_ids_affected'], name='changelog_user_ids_gin'),
        ]


