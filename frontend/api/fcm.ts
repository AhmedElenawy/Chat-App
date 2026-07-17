/**
 * api/fcm.ts — matches chat/views.py FCMDeviceTokenView
 * POST /FCMDevice/token/ → { registration_token, device_type }
 */
import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import client from './client';

export const fcmApi = {
  registerToken: async (): Promise<void> => {
    // iOS Simulator / Android Emulator have no APNs support
    if (!Device.isDevice) {
      console.log('[FCM] Skipping — Simulator has no APNs support.');
      return;
    }

    try {
      if (Platform.OS === 'ios') {
        await messaging().registerDeviceForRemoteMessages();
      }

      const status = await messaging().requestPermission();
      const granted =
        status === messaging.AuthorizationStatus.AUTHORIZED ||
        status === messaging.AuthorizationStatus.PROVISIONAL;

      if (!granted) {
        console.warn('[FCM] Permission not granted.');
        return;
      }

      const token = await messaging().getToken();
      if (!token) return;

      await client.post('/FCMDevice/token/', {
        registration_token: token,
        device_type: Platform.OS === 'ios' ? 'ios' : 'android',
      });

      console.log('[FCM] ✓ Token registered.');
    } catch (e) {
      console.error('[FCM] Failed:', e);
    }
  },
};
