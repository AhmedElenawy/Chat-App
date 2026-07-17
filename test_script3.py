import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.test import RequestFactory
from chat.views import FriendDeleteView
from authentication.models import User

u1 = User.objects.get(id=8)
u5 = User.objects.get(id=7)
u1.friends.remove(u5)  # remove them so exists() is false!

factory = RequestFactory()
request = factory.delete('/friends/7/delete/')
request.user = u1

view = FriendDeleteView.as_view()
response = view(request, pk=7)
print("Response status:", response.status_code)
print("Response content:", response.content)
