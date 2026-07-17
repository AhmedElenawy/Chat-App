import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from authentication.models import User
from chat.models import Room

print("Users:", list(User.objects.values_list('id', 'username')))
for u in User.objects.all():
    print(f"User {u.id} ({u.username}) friends:", list(u.friends.values_list('id', flat=True)))
