import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from authentication.models import User
from chat.models import Room

# Create users
u1, _ = User.objects.get_or_create(username='test1')
u2, _ = User.objects.get_or_create(username='test2')

# Add friend (simulate FriendsView.post)
u1.friends.add(u2)
room = Room.objects.create(type='private')
room.members.set([u1, u2])

print("u1 friends:", u1.friends.all())
print("Rooms with u1 and u2:", u1.room_members.filter(type='private', members=u2).first())

