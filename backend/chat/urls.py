from django.urls import path, include
from . import views
from rest_framework.routers import DefaultRouter

app_name = 'chat'

router = DefaultRouter()
router.register(r'rooms', views.RoomView, basename='rooms')

urlpatterns = [
    path('', include(router.urls)),
    path('rooms/<int:room_id>/messages/',
          views.MessagesViewSet.as_view({
              'get': 'list',
          }), name='room-messages-list'),

    path('rooms/<int:room_id>/messages/<int:pk>/',
          views.MessagesViewSet.as_view({
             'put': 'update',
             'patch': 'partial_update',
             'delete': 'destroy',
          }), name='room-message-detail'),

    path('media/upload/', views.MediaUploadView.as_view(), name='media-upload'),
    path('friends/', views.FriendsView.as_view(), name='friends'),
    path('friends/<int:pk>/delete/', views.FriendDeleteView.as_view(), name='friend-delete'),
    path("FCMDevice/token/", views.FCMDeviceTokenView.as_view(), name="FCMDevice-token"),
    path("sync/", views.SyncView.as_view(), name="sync"),


]