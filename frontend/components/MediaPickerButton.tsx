import React, { useState } from 'react';
import { View, Pressable, Text, StyleSheet, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { rounded, colors, typography, sizing, elevation } from '@/constants/theme';

interface Props {
  onSelect: (file: {
    uri: string;
    name: string;
    type: string;
    mimeType: 'image' | 'video' | 'file';
  }) => void;
}

export function MediaPickerButton({ onSelect }: Props) {
  const [open, setOpen] = useState(false);

  const handleImageVideo = async () => {
    setOpen(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const isVideo = asset.type === 'video' || asset.uri.endsWith('.mp4');
      onSelect({
        uri: asset.uri,
        name: asset.fileName ?? `media.${isVideo ? 'mp4' : 'jpg'}`,
        type: asset.mimeType ?? (isVideo ? 'video/mp4' : 'image/jpeg'),
        mimeType: isVideo ? 'video' : 'image',
      });
    }
  };

  const handleDocument = async () => {
    setOpen(false);
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      onSelect({
        uri: asset.uri,
        name: asset.name,
        type: asset.mimeType ?? 'application/octet-stream',
        mimeType: 'file',
      });
    }
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setOpen(!open)}
        style={[styles.btn]}
      >
        <Text style={{ fontSize: 24, color: colors.textSecondary, lineHeight: 28 }}>+</Text>
      </Pressable>

      {open && (
        <View
          style={[styles.menu]}
        >
          <Pressable onPress={handleImageVideo} style={styles.menuItem}>
            <Text style={[typography.bodyMd, { color: colors.textPrimary }]}>Photo / Video</Text>
          </Pressable>
          <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />
          <Pressable onPress={handleDocument} style={styles.menuItem}>
            <Text style={[typography.bodyMd, { color: colors.textPrimary }]}>Document</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative', zIndex: 10 },
  btn: { 
    width: sizing.hitMin, 
    height: sizing.hitMin, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: 'transparent'
  },
  menu: {
    position: 'absolute',
    bottom: sizing.hitMin + 8,
    left: 0,
    width: 160,
    borderRadius: rounded.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
    overflow: 'hidden',
    ...elevation.lg,
  },
  menuItem: { paddingVertical: 12, paddingHorizontal: 16 },
});
