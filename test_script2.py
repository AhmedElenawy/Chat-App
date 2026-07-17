import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from authentication.models import User
from chat.models import Room

# Create users
u1, _ = User.objects.get_or_create(username='user1', email='user1@test.com')
u5, _ = User.objects.get_or_create(username='user5', email='user5@test.com')

# Add friend
u1.friends.add(u5)
print("u1 friends:", list(u1.friends.values_list('id', flat=True)))
print("u5 friends:", list(u5.friends.values_list('id', flat=True)))

print("u1 has u5?", u1.friends.filter(id=u5.id).exists())
print("u5 has u1?", u5.friends.filter(id=u1.id).exists())

room = Room.objects.create(type='private')
room.members.set([u1, u5])

found_room = Room.objects.filter(type='private', members=u1).filter(members=u5).first()
print("Found room:", found_room)
