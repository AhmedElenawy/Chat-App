import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';

export default function FriendsLayout() {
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
      <Stack.Screen 
        name="add" 
        options={{ 
          title: 'Add Friend',
          presentation: 'modal',
          animation: 'slide_from_bottom'
        }} 
      />
    </Stack>
  );
}
