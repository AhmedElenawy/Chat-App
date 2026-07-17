import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Radius, colors, FontFamily } from '@/constants/theme';
import { getFullImageUrl } from '@/constants/env';

interface Props {
  uri?: string | null;
  name?: string | null;
  size?: number;
}

export function Avatar({ uri, name, size = 44 }: Props) {
  const initial = (name ?? '?')[0]?.toUpperCase() ?? '?';

  if (uri) {
    return (
      <Image
        source={{ uri: getFullImageUrl(uri) }}
        style={[styles.img, { width: size, height: size, borderRadius: size / 2 }]}
        contentFit="cover"
      />
    );
  }

  return (
    <View
      style={[
        styles.placeholder,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.border },
      ]}
    >
      <Text style={[styles.initial, { color: colors.canvas, fontSize: size * 0.4 }]}>
        {initial}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  img: { borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' },
  placeholder: { justifyContent: 'center', alignItems: 'center' },
  initial: { fontFamily: FontFamily.bold },
});
