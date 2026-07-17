import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSendOtp } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { spacing, colors, FontFamily } from '@/constants/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const mutation = useSendOtp();

  const handle = () => {
    if (!email.trim()) {
      setError('Enter your email.');
      return;
    }
    setError(null);
    mutation.mutate(
      { email: email.trim().toLowerCase(), purpose: 'password_reset' },
      {
        onSuccess: () =>
          router.push({
            pathname: '/(auth)/verify-otp',
            params: { email: email.trim().toLowerCase(), purpose: 'password_reset' },
          }),
        onError: (e: any) => setError(e?.response?.data?.error ?? 'Failed to send reset code.'),
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Text style={[styles.backText, { color: colors.textSecondary }]}>← Back</Text>
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Forgot password?</Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>
          Enter your email and we&apos;ll send a reset code.
        </Text>

        {error && (
          <View
            style={[
              styles.err,
              { borderColor: colors.error, backgroundColor: 'rgba(239, 68, 68, 0.1)' },
            ]}
          >
            <Text
              style={{
                color: colors.error,
                fontFamily: FontFamily.regular,
                fontSize: 14,
                lineHeight: 20,
              }}
            >
              {error}
            </Text>
          </View>
        )}

        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Button
          title="Send Reset Code"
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
  back: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 20,
    left: spacing.lg,
    paddingVertical: 4,
  },
  backText: { fontSize: 14, fontFamily: FontFamily.medium },
  title: {
    fontSize: 28,
    fontFamily: FontFamily.bold,
    lineHeight: 34,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  sub: { fontSize: 14, fontFamily: FontFamily.regular, lineHeight: 20, marginBottom: 28 },
  err: { padding: 12, borderWidth: 1, borderRadius: 8, marginBottom: 20 },
});
