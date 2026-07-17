import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useResetPassword } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { spacing, colors, FontFamily } from '@/constants/theme';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ otp_token: string }>();
  const otp_token = params.otp_token ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const mutation = useResetPassword();

  const handle = () => {
    if (!password) {
      setError('Enter a new password.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    mutation.mutate(
      { otp_token, password },
      {
        onSuccess: () =>
          Alert.alert('Password reset!', 'You can now sign in with your new password.', [
            { text: 'Sign In', onPress: () => router.replace('/(auth)/login') },
          ]),
        onError: (e: any) => setError(e?.response?.data?.error ?? 'Reset failed.'),
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Set new password</Text>

        {error && (
          <View
            style={[
              styles.err,
              { borderColor: colors.error, backgroundColor: 'rgba(239, 68, 68, 0.1)' },
            ]}
          >
            <Text style={{ color: colors.error, fontFamily: FontFamily.regular, fontSize: 14 }}>
              {error}
            </Text>
          </View>
        )}

        <Input
          label="New Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Min 8 characters"
          secureTextEntry
        />
        <Input
          label="Confirm Password"
          value={confirm}
          onChangeText={setConfirm}
          placeholder="Repeat password"
          secureTextEntry
        />

        <Button
          title="Reset Password"
          onPress={handle}
          loading={mutation.isPending}
          style={{ marginTop: 8 }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, justifyContent: 'center' },
  title: {
    fontSize: 28,
    fontFamily: FontFamily.bold,
    lineHeight: 34,
    letterSpacing: -0.5,
    marginBottom: 28,
  },
  err: { padding: 12, borderWidth: 1, borderRadius: 8, marginBottom: 20 },
});
