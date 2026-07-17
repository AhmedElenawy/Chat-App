import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  Text,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '@/store/authStore';
import { useUpdateProfile, useLogout } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { spacing, colors, typography, sizing, rounded } from '@/constants/theme';
import { getFullImageUrl } from '@/constants/env';

export default function EditProfileScreen() {
  const router = useRouter();

  const user = useAuthStore((s) => s.currentUser);
  const updateMutation = useUpdateProfile();
  const logoutMutation = useLogout();

  const [first, setFirst] = useState(user?.first_name ?? '');
  const [last, setLast] = useState(user?.last_name ?? '');
  const [desc, setDesc] = useState(user?.description ?? '');
  const [phone, setPhone] = useState(user?.phone_number ?? '');
  const [image, setImage] = useState<{ uri: string; name: string; type: string } | null>(null);

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setImage({
        uri: asset.uri,
        name: asset.fileName || 'profile.jpg',
        type: asset.mimeType || 'image/jpeg',
      });
    }
  };

  const handleSave = () => {
    updateMutation.mutate(
      {
        first_name: first,
        last_name: last,
        description: desc,
        phone_number: phone,
        ...(image ? { image } : {}),
      },
      {
        onSuccess: () => {
          Alert.alert('Success', 'Profile updated!');
          router.back();
        },
        onError: () => Alert.alert('Error', 'Failed to update profile.'),
      },
    );
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => logoutMutation.mutate() },
    ]);
  };

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: 'Edit Profile',
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.textPrimary,
          headerShadowVisible: false,
          headerBackTitleVisible: false,
          headerBackTitle: ''
        }} 
      />
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.canvas }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.imgContainer}>
          <Image
            source={{ uri: image?.uri ?? getFullImageUrl(user?.image) ?? undefined }}
            style={[styles.img, { borderColor: colors.border, backgroundColor: colors.surface }]}
          />
          <Button
            title="Change Photo"
            onPress={handlePickImage}
            variant="secondary"
            style={styles.imgBtn}
          />
        </View>

        {user?.email && (
          <Text style={[styles.email, { color: colors.textSecondary }]}>
            {user.email}
          </Text>
        )}

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Input label="First Name" value={first} onChangeText={setFirst} />
          </View>
          <View style={{ flex: 1 }}>
            <Input label="Last Name" value={last} onChangeText={setLast} />
          </View>
        </View>

        <Input
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <Input
          label="About Me"
          value={desc}
          onChangeText={setDesc}
          multiline
          containerStyle={{ marginBottom: 32 }}
        />

        <Button
          title="Save Changes"
          onPress={handleSave}
          loading={updateMutation.isPending}
          style={{ marginBottom: 16 }}
        />
        <Button
          title="Sign Out"
          onPress={handleLogout}
          variant="danger"
          loading={logoutMutation.isPending}
        />
      </ScrollView>
    </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl },
  imgContainer: { alignItems: 'center', marginBottom: spacing.xl },
  img: { width: sizing.avatarXxl, height: sizing.avatarXxl, borderRadius: 9999, borderWidth: 1 },
  imgBtn: { marginTop: spacing.base },
  email: { textAlign: 'center', marginBottom: spacing.xl, ...typography.bodyMd },
});
