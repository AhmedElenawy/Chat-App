import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useLogin, useGoogleAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { spacing, colors, FontFamily } from '@/constants/theme';
import { ENV } from '@/constants/env';

try {
  GoogleSignin.configure({ webClientId: ENV.GOOGLE_CLIENT_ID });
} catch {
  // Google Sign-In not available (web)
}

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});

  const loginMutation = useLogin();
  const googleMutation = useGoogleAuth();

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = () => {
    if (!validate()) return;
    loginMutation.mutate(
      { email: email.trim().toLowerCase(), password },
      {
        onError: (err: any) => {
          const msg =
            err?.response?.data?.detail ?? err?.response?.data?.email?.[0] ?? 'Login failed.';
          setErrors({ general: msg });
        },
      },
    );
  };

  const handleGoogle = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const result = await GoogleSignin.signIn();
      const idToken = result.data?.idToken;
      if (!idToken) throw new Error('No ID token');
      googleMutation.mutate(idToken, {
        onError: () => setErrors({ general: 'Google sign-in failed.' }),
      });
    } catch (e: any) {
      if (e.code !== 'SIGN_IN_CANCELLED') {
        setErrors({ general: 'Google sign-in failed.' });
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: colors.textPrimary }]}>Welcome back</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Sign in to your account
        </Text>

        {errors.general ? (
          <View
            style={[
              styles.errorBox,
              { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: colors.error },
            ]}
          >
            <Text style={[styles.errorText, { color: colors.error }]}>{errors.general}</Text>
          </View>
        ) : null}

        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          error={errors.email}
        />

        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
          error={errors.password}
        />

        <Pressable onPress={() => router.push('/(auth)/forgot-password')} style={styles.forgot}>
          <Text style={[styles.forgotText, { color: colors.primary }]}>Forgot password?</Text>
        </Pressable>

        <Button
          title="Sign In"
          onPress={handleLogin}
          loading={loginMutation.isPending}
          style={styles.btn}
        />

        <View style={[styles.divider, { borderColor: colors.border }]}>
          <Text style={[styles.dividerText, { color: colors.textSecondary }]}>or</Text>
        </View>

        <Button
          title="Continue with Google"
          onPress={handleGoogle}
          loading={googleMutation.isPending}
          variant="secondary"
        />

        <Pressable onPress={() => router.push('/(auth)/register')} style={styles.signUp}>
          <Text style={[styles.signUpText, { color: colors.textSecondary }]}>
            Don&apos;t have an account?{` `}
            <Text style={{ color: colors.primary, fontFamily: FontFamily.semiBold }}>Sign up</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: spacing.lg, justifyContent: 'center' },
  title: {
    fontSize: 28,
    fontFamily: FontFamily.bold,
    lineHeight: 34,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular, lineHeight: 20, marginBottom: 32 },
  errorBox: { padding: 12, borderWidth: 1, borderRadius: 8, marginBottom: 20 },
  errorText: { fontSize: 14, fontFamily: FontFamily.regular, lineHeight: 20 },
  forgot: { alignSelf: 'flex-end', marginBottom: 20, marginTop: -8, paddingVertical: 4 },
  forgotText: { fontSize: 14, fontFamily: FontFamily.medium },
  btn: { marginBottom: 16 },
  divider: { alignItems: 'center', marginVertical: 16, borderTopWidth: 1 },
  dividerText: {
    backgroundColor: colors.canvas,
    paddingHorizontal: 12,
    marginTop: -10,
    fontSize: 12,
    fontFamily: FontFamily.regular,
  },
  signUp: { alignItems: 'center', marginTop: 24, padding: 8 },
  signUpText: { fontSize: 14, fontFamily: FontFamily.regular },
});
