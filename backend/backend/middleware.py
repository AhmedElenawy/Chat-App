import jwt
from urllib.parse import parse_qs

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser
from channels.middleware import BaseMiddleware

from rest_framework_simplejwt.tokens import UntypedToken
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError



async def get_user(id):
    User = get_user_model()

    try:
        return await User.objects.aget(pk=id)
    except User.DoesNotExist:
        return AnonymousUser()



class JWTMiddlewareStack(BaseMiddleware):
    async def __call__(self, scope, receive, send):
        # from byte to string
        query_string = scope.get('query_string', b'').decode('utf-8')
        # from string to dict
        query_params = parse_qs(query_string)
        token = query_params.get('token', [None])[0]
        if not token:
            scope['user'] = AnonymousUser()
        else:
            try:
                # verify token
                validated_token = UntypedToken(token)
                # decode
                user_id = validated_token.payload.get('user_id')

                scope['user'] = await get_user(user_id)
            except (InvalidToken, TokenError):
                scope['user'] = AnonymousUser()
        return await super().__call__(scope, receive, send)

