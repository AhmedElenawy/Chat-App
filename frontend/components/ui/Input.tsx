import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { rounded, colors, sizing, typography } from '@/constants/theme';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  containerStyle?: ViewStyle;
}

export function Input({ label, error, helperText, containerStyle, ...rest }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>}
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            color: colors.textPrimary,
            borderColor: error ? colors.error : focused ? colors.borderInputFocus : colors.borderInput,
            borderWidth: 1,
          },
        ]}
        placeholderTextColor={colors.textTertiary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...rest}
      />
      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
      {!error && helperText && (
        <Text style={[styles.helper, { color: colors.textTertiary }]}>{helperText}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { ...typography.bodySmMedium, marginBottom: 6 },
  input: {
    height: sizing.hitMin, // 44dp
    borderRadius: rounded.md, // 12dp
    paddingHorizontal: 16,
    paddingVertical: 12,
    ...typography.bodyMd,
  },
  error: { ...typography.bodySm, marginTop: 4 },
  helper: { ...typography.bodySm, marginTop: 4 },
});
