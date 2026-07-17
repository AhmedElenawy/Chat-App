from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.db import transaction
from django.contrib.auth.password_validation import validate_password

User = get_user_model()

class ValidateEmailMixin:
    def validate_email(self, value):
        email = value.lower().strip()
        user = User.objects.filter(email__iexact=email).first()
        if not user:
            return email
        
        if user and not user.is_active:
            user.delete()
            return email
        
        raise serializers.ValidationError('User with this email already exists.')


class ProfileSerializer(serializers.ModelSerializer):
    # We can use standard ModelSerializer now since it's a flat model
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'description', 'image', 'phone_number')
        
    # The custom update() method is completely removed! 
    # DRF natively handles updating direct model fields.


class RegisterSerializer(serializers.ModelSerializer, ValidateEmailMixin):
    password = serializers.CharField(write_only=True)
    username = serializers.CharField(required=False, allow_blank=True)
    
    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'first_name', 'last_name', 'description', 'image')

    def create(self, validated_data):
        password = validated_data.pop('password')
        # If username isn't provided, default to email
        username = validated_data.get('username') or validated_data.get('email')

        # Pass the rest of the validated data (including description/image) directly to User
        user = User(**validated_data)
        user.set_password(password)
        user.username = username
        user.is_active = False
        user.save()
        
        return user


class LoginSerializer(TokenObtainPairSerializer):
    username_field = 'email'

    @classmethod
    def get_token(cls, user):
        if not user.is_active:
            raise serializers.ValidationError('User account is not active.')
        token = super().get_token(user)
        token['name'] = user.get_full_name()
            
        return token
    

class GenerateOtpSerializer(serializers.Serializer):
    email = serializers.EmailField()
    purpose = serializers.CharField()

class VerifyOtpSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField()
    purpose = serializers.CharField()

class ResetPasswordSerializer(serializers.Serializer):
    otp_token = serializers.CharField()
    password = serializers.CharField() 

    def validate_password(self, value):
            validate_password(value)
            return value

class ActivateAccountSerializer(serializers.Serializer):
    otp_token = serializers.CharField()
    

class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()