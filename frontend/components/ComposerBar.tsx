import React, { useState } from 'react';
import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MediaPickerButton } from './MediaPickerButton';
import { colors, spacing, rounded, typography, sizing } from '@/constants/theme';

interface ComposerBarProps {
  onSendText: (text: string) => void;
  onSendMedia: (file: {
    uri: string;
    name: string;
    type: string;
    mimeType: 'image' | 'video' | 'file';
  }) => void;
}

export function ComposerBar({ onSendText, onSendMedia }: ComposerBarProps) {
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);

  const handleSend = () => {
    if (!text.trim()) return;
    onSendText(text);
    setText('');
  };

  const disabled = !text.trim();

  return (
    <View style={styles.container}>
      <View style={styles.attachWrapper}>
        <MediaPickerButton onSelect={onSendMedia} />
      </View>

      <TextInput
        style={[
          styles.input,
          focused && styles.inputFocused,
        ]}
        value={text}
        onChangeText={setText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Message..."
        placeholderTextColor={colors.textSecondary}
        multiline
        maxLength={1000}
      />

      <Pressable
        onPress={handleSend}
        disabled={disabled}
        style={[
          styles.sendBtn,
          disabled ? styles.sendBtnDisabled : styles.sendBtnActive,
        ]}
      >
        <MaterialCommunityIcons
          name="arrow-up"
          size={sizing.iconMd}
          color={disabled ? colors.textTertiary : colors.textOnPrimary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.md, // closest to composer-h 12
    paddingHorizontal: spacing.base,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  attachWrapper: {
    width: sizing.hitMin,
    height: sizing.hitMin,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: -4, // Adjust alignment with input
  },
  input: {
    flex: 1,
    backgroundColor: colors.canvas,
    color: colors.textPrimary,
    ...typography.bodyLg,
    borderRadius: rounded.input,
    borderWidth: 1,
    borderColor: colors.borderInput,
    paddingVertical: 10,
    paddingHorizontal: 16,
    minHeight: 40,
    maxHeight: 120,
  },
  inputFocused: {
    borderColor: colors.borderInputFocus,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnActive: {
    backgroundColor: colors.primary,
  },
  sendBtnDisabled: {
    backgroundColor: colors.surfaceRaised,
  },
});
