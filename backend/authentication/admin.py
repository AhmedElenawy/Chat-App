from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth import get_user_model

User = get_user_model()

# This tells Django to show your custom User model in the admin panel 
# using the standard, clean layout
admin.site.register(User, UserAdmin)