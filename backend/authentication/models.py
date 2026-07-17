from django.db import models
from django.conf import settings
from phonenumber_field.modelfields import PhoneNumberField
from django.contrib.auth.models import AbstractUser

# Create your models here.

class User(AbstractUser):
    description = models.TextField(null=True, blank=True)
    image = models.ImageField(upload_to='profile_images', null=True, blank=True)
    phone_number = PhoneNumberField(null=True, blank=True)
    friends = models.ManyToManyField("self", symmetrical=True, blank=True)
    # class Profile(models.Model):
    #     user = models.OneToOneField(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="profile")
    #     description = models.TextField(null=True, blank=True)
    #     image = models.ImageField(upload_to='profile_images', null=True, blank=True)
    #     phone_number = PhoneNumberField(null=True, blank=True)