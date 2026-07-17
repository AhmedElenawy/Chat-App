import { useEffect } from 'react';
import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { syncApi } from '@/api/sync';

export function usePushNotifications({ onNavigateToRoom }: { onNavigateToRoom: (roomId: number) => void }) {
  useEffect(() => {
    // Helper to process tap action
    const processNotification = async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
      if (remoteMessage && remoteMessage.data) {
        // Extract room_id from the notification payload
        const roomId = Number(remoteMessage.data.room_id);
        if (roomId && !isNaN(roomId)) {
          console.log('[FCM] Notification tapped, navigating to room:', roomId);
          
          // Trigger a sync pull to ensure the local DB has the latest message before opening
          try {
            await syncApi.pull();
          } catch (e) {
            console.error('[FCM] Pre-navigation sync failed', e);
          }

          // Navigate to the room
          onNavigateToRoom(roomId);
        }
      }
    };

    // 1. App in Background: User taps notification
    const unsubscribe = messaging().onNotificationOpenedApp(processNotification);

    // 2. App Quit State: User taps notification and app launches
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          processNotification(remoteMessage);
        }
      });

    return unsubscribe;
  }, [onNavigateToRoom]);
}
