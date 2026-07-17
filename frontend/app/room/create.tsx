import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useCreateRoom } from '@/hooks/useRooms';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spacing, Radius, colors } from '@/constants/theme';

export default function CreateRoomScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<{ uri: string; name: string; type: string } | null>(null);

  const createMutation = useCreateRoom();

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
        name: asset.fileName || 'room.jpg',
        type: asset.mimeType || 'image/jpeg',
      });
    }
  };

  const handleCreate = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Room name is required.');
      return;
    }
    createMutation.mutate(
      { name: name.trim(), description: description.trim(), image: image ?? undefined },
      {
        onSuccess: (room) => {
          router.replace(`/room/${room.id}`);
        },
        onError: () => Alert.alert('Error', 'Failed to create group.'),
      },
    );
  };

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: 'New Group',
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
          {image ? (
            <Image
              source={{ uri: image.uri }}
              style={[styles.img, { borderColor: colors.border }]}
            />
          ) : (
            <View
              style={[
                styles.imgPlaceholder,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            />
          )}
          <Button
            title="Pick Image"
            onPress={handlePickImage}
            variant="secondary"
            style={styles.imgBtn}
          />
        </View>

        <Input
          label="Group Name *"
          value={name}
          onChangeText={setName}
          placeholder="Weekend Trip"
          autoCapitalize="words"
        />
        <Input
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Optional"
          multiline
          containerStyle={{ marginBottom: 32 }}
        />

        <Button title="Create Group" onPress={handleCreate} loading={createMutation.isPending} />
      </ScrollView>
    </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg },
  imgContainer: { alignItems: 'center', marginBottom: 32 },
  img: { width: 100, height: 100, borderRadius: 50, borderWidth: 1 },
  imgPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  imgBtn: { marginTop: 16 },
});
