from celery import shared_task
import firebase_admin
from firebase_admin import credentials, messaging
from django.apps import apps
from django.conf import settings
import json
# Initialize Firebase for only once
try:
    if not firebase_admin._apps:
        firebase_admin.initialize_app()
except:
    pass




@shared_task(name="notifications.tasks.send_push_notification")
def send_push_notification(user_id, payload):

    FCMDevice = apps.get_model('chat', 'FCMDevice')
    # user might have many devices
    tokens = FCMDevice.objects.filter(user_id=user_id, is_active=True)
    if not tokens.exists():
        return 0
    tokens = list(tokens.values_list('registration_token', flat=True))
    sanitized_payload = {}
    for k, v in payload.items():
        if isinstance(v, (dict, list)):
            sanitized_payload[str(k)] = json.dumps(v)
        else:
            sanitized_payload[str(k)] = str(v)

    message = messaging.MulticastMessage(
        notification=messaging.Notification(
            # Fix: use .get() to avoid KeyError when 'type' or 'event' keys are
            # absent from the payload (e.g. direct consumer push path).
            title=sanitized_payload.get('type', 'Notification'),
            body=sanitized_payload.get('event', '')
        ),
        data=sanitized_payload,
        tokens=tokens
    )
    # check error during sent
    try:
        response = messaging.send_multicast(message)
    except Exception as e:
        print(e)
        return 0
    
    # see how many device failed to recieve
    # check if the failure is due to invalid token or unauthorized or internal error
    # if it is due to invalid token, delete the token
    # if it is due to unauthorized, delete the token
    # if it is due to internal error do 
    if response.failure_count > 0:
        invalid_tokens = []
        for i, res in enumerate(response.responses):
            if not res.success:
                # Fix: res.exception can be None even when success=False in some
                # FCM SDK versions (network errors, quota exceeded, etc.).
                # Accessing .code on None raises AttributeError and crashes the task.
                if res.exception is None:
                    continue
                error_code = res.exception.code
                if error_code in ['messaging/invalid-registration-token', 'messaging/registration-token-not-registered']:
                    invalid_tokens.append(tokens[i])
        
        if invalid_tokens:
            FCMDevice.objects.filter(registration_token__in=invalid_tokens).delete()
    
    return response.success_count
    
