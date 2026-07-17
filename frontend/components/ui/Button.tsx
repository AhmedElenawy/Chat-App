import React from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet, type ViewStyle } from 'react-native';
import { rounded, sizing, colors, FontFamily } from '@/constants/theme';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  style?: ViewStyle;
}

export function Button({ title, onPress, loading, disabled, variant = 'primary', style }: Props) {
  let bg: string = colors.primary;
  let textColor: string = colors.textOnPrimary;
  let borderColor: string = 'transparent';
  let borderWidth = 0;
  let fontFam = FontFamily.medium;
  let fontSize = 14;

  if (variant === 'secondary') {
    bg = 'transparent';
    textColor = colors.primary;
    borderColor = colors.primary;
    borderWidth = 1.5;
  } else if (variant === 'danger') {
    bg = 'rgba(239, 68, 68, 0.1)'; // error-bg
    textColor = colors.error;
  } else if (variant === 'ghost') {
    bg = 'transparent';
    textColor = colors.textSecondary;
  }

  if (disabled || loading) {
    if (variant === 'primary') {
      bg = colors.surfaceRaised;
      textColor = colors.textTertiary;
    }
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: pressed && variant === 'primary' ? colors.primary : bg,
          borderColor,
          borderWidth,
        },
        (disabled || loading) && variant !== 'primary' && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text style={{ color: textColor, fontFamily: fontFam, fontSize }}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: sizing.hitMin, // 44dp
    borderRadius: rounded.chip, // 9999
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  disabled: { opacity: 0.5 },
  pressed: { transform: [{ translateY: 1 }] },
});
