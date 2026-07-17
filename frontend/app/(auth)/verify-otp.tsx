import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useVerifyOtp, useActivateAccount, useSendOtp } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { spacing, colors, FontFamily, rounded } from '@/constants/theme';
import type { OtpPurpose } from '@/types/api';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email: string; purpose: OtpPurpose }>();
  const email = params.email ?? '';
  const purpose = params.purpose ?? 'account_activation';

  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  React.useEffect(() => {
    let timer: any;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const verifyMutation = useVerifyOtp();
  const activateMutation = useActivateAccount();
  const sendOtpMutation = useSendOtp();

  const handleVerify = () => {
    if (otp.trim().length !== 6) {
      setError('Enter the 6-digit OTP from your email.');
      return;
    }
    if (!email) {
      setError('Missing email parameter.');
      return;
    }
    setError(null);

    verifyMutation.mutate(
      { email, otp: otp.trim(), purpose },
      {
        onSuccess: (otp_token) => {
          if (purpose === 'account_activation') {
            activateMutation.mutate(otp_token, {
              onSuccess: () => {
                Alert.alert('Account activated!', 'You can now sign in.', [
                  { text: 'Sign In', onPress: () => router.replace('/(auth)/login') },
                ]);
              },
              onError: (e: any) => setError(e?.response?.data?.error ?? 'Activation failed.'),
            });
          } else {
            // password_reset — pass otp_token to next screen
            router.push({ pathname: '/(auth)/reset-password', params: { otp_token } });
          }
        },
        onError: (e: any) => setError(e?.response?.data?.error ?? 'Invalid OTP.'),
      },
    );
  };

  const handleResend = () => {
    if (countdown > 0) return;
    if (!email) {
      setError('Missing email parameter.');
      return;
    }
    sendOtpMutation.mutate(
      { email, purpose },
      {
        onSuccess: () => {
          Alert.alert('Sent!', 'A new OTP has been sent to your email.');
          setCountdown(60);
        },
        onError: () => Alert.alert('Error', 'Failed to resend OTP.'),
      },
    );
  };

  const loading = verifyMutation.isPending || activateMutation.isPending;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Text style={[styles.backText, { color: colors.textSecondary }]}>← Back</Text>
        </Pressable>

        <Text style={[styles.title, { color: colors.textPrimary }]}>Check your email</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          We sent a code to{'\n'}
          <Text style={{ color: colors.textPrimary, fontFamily: FontFamily.semiBold }}>
            {email}
          </Text>
        </Text>

        {error && (
          <View
            style={[
              styles.errorBox,
              { borderColor: colors.error, backgroundColor: 'rgba(239, 68, 68, 0.1)' },
            ]}
          >
            <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          </View>
        )}

        <TextInput
          style={[
            styles.otpInput,
            { backgroundColor: colors.surface, color: colors.textPrimary, borderColor: colors.border },
          ]}
          value={otp}
          onChangeText={setOtp}
          placeholder="Enter OTP code"
          placeholderTextColor={colors.textTertiary}
          keyboardType="number-pad"
          maxLength={6}
          autoFocus
        />

        <Button title="Verify" onPress={handleVerify} loading={loading} style={styles.btn} />

        <Pressable
          onPress={handleResend}
          style={styles.resend}
          disabled={sendOtpMutation.isPending || countdown > 0}
        >
          <Text style={[styles.resendText, { color: (sendOtpMutation.isPending || countdown > 0) ? colors.textSecondary : colors.primary }]}>
            {sendOtpMutation.isPending ? 'Sending…' : countdown > 0 ? `Resend code in ${countdown}s` : 'Resend code'}
          </Text>
        </Pressable>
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
    marginBottom: 10,
  },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular, lineHeight: 20, marginBottom: 32 },
  errorBox: { padding: 12, borderWidth: 1, borderRadius: 8, marginBottom: 20 },
  errorText: { fontSize: 14, fontFamily: FontFamily.regular, lineHeight: 20 },
  otpInput: {
    height: 56,
    borderRadius: rounded.md,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 22,
    textAlign: 'center',
    fontFamily: FontFamily.mono,
    letterSpacing: 8,
    marginBottom: 24,
  },
  btn: {},
  resend: { alignItems: 'center', marginTop: 24, padding: 8 },
  resendText: { fontSize: 14, fontFamily: FontFamily.medium },
});
