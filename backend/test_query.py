from authentication.models import User
from chat.models import Room

u1 = User.objects.filter(username='u1').first()
if not u1:
    u1 = User.objects.create(username='u1')
u2 = User.objects.filter(username='u2').first()
if not u2:
    u2 = User.objects.create(username='u2')

u1.friends.add(u2)
room = Room.objects.create(type='private')
room.members.set([u1, u2])

print("Are they friends?", u1.friends.filter(id=u2.id).exists())
found_room = u1.room_members.filter(type='private', members=u2).first()
print("Found room:", found_room)
if found_room:
    print("Room members:", found_room.members.all())
