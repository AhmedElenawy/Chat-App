import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';

export default function RoomLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerShadowVisible: false,
        headerBackTitleVisible: false,
        headerBackTitle: '',
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
      <Stack.Screen name="create" options={{ title: 'New Group' }} />
      <Stack.Screen name="info" options={{ title: 'Room Info' }} />
    </Stack>
  );
}
