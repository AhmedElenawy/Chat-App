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
import * as ImagePicker from 'expo-image-picker';
import { useRegister, useSendOtp } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { spacing, colors, FontFamily } from '@/constants/theme';

export default function RegisterScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [image, setImage] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets && result.assets[0]) {
      const asset = result.assets[0];
      setImage({
        uri: asset.uri,
        name: asset.fileName || 'avatar.jpg',
        type: asset.mimeType || 'image/jpeg',
      });
    }
  };

  const registerMutation = useRegister();
  const sendOtpMutation = useSendOtp();
  const isLoading = registerMutation.isPending || sendOtpMutation.isPending;

  const handleRegister = () => {
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setError(null);

    registerMutation.mutate(
      { 
        email: email.trim().toLowerCase(), 
        password, 
        first_name: firstName, 
        last_name: lastName,
        phone_number: phoneNumber,
        image: image || undefined
      },
      {
        onSuccess: () => {
          // Auto-send activation OTP then navigate to verify
          sendOtpMutation.mutate(
            { email: email.trim().toLowerCase(), purpose: 'account_activation' },
            {
              onSuccess: () =>
                router.push({
                  pathname: '/(auth)/verify-otp',
                  params: { email: email.trim().toLowerCase(), purpose: 'account_activation' },
                }),
              onError: () =>
                router.push({
                  pathname: '/(auth)/verify-otp',
                  params: { email: email.trim().toLowerCase(), purpose: 'account_activation' },
                }),
            },
          );
        },
        onError: (err: any) => {
          const d = err?.response?.data;
          setError(d?.email?.[0] ?? d?.password?.[0] ?? d?.detail ?? 'Registration failed.');
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Text style={[styles.backText, { color: colors.textSecondary }]}>← Back</Text>
        </Pressable>

        <Text style={[styles.title, { color: colors.textPrimary }]}>Create account</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          You&apos;ll verify your email before signing in.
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

        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <Pressable onPress={pickImage}>
            <Avatar uri={image?.uri} name={firstName} size={80} />
            <Text style={{ color: colors.primary, marginTop: 8, fontFamily: FontFamily.medium }}>
              {image ? 'Change Photo' : 'Add Photo'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Input
              label="First Name"
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Ahmed"
              autoCapitalize="words"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Last Name"
              value={lastName}
              onChangeText={setLastName}
              placeholder="Ali"
              autoCapitalize="words"
            />
          </View>
        </View>

        <Input
          label="Phone Number"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          placeholder="+1234567890"
          keyboardType="phone-pad"
        />

        <Input
          label="Email *"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Input
          label="Password *"
          value={password}
          onChangeText={setPassword}
          placeholder="Min 8 characters"
          secureTextEntry
        />

        <Button
          title="Create Account"
          onPress={handleRegister}
          loading={isLoading}
          style={styles.btn}
        />

        <Pressable onPress={() => router.push('/(auth)/login')} style={styles.signIn}>
          <Text style={[styles.signInText, { color: colors.textSecondary }]}>
            Already have an account?{` `}
            <Text style={{ color: colors.primary, fontFamily: FontFamily.semiBold }}>Sign in</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: spacing.lg, justifyContent: 'center' },
  back: { alignSelf: 'flex-start', marginBottom: 24, paddingVertical: 4 },
  backText: { fontSize: 14, fontFamily: FontFamily.medium },
  title: {
    fontSize: 28,
    fontFamily: FontFamily.bold,
    lineHeight: 34,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular, lineHeight: 20, marginBottom: 28 },
  errorBox: { padding: 12, borderWidth: 1, borderRadius: 8, marginBottom: 20 },
  errorText: { fontSize: 14, fontFamily: FontFamily.regular, lineHeight: 20 },
  row: { flexDirection: 'row', gap: 12 },
  btn: { marginTop: 8 },
  signIn: { alignItems: 'center', marginTop: 24, padding: 8 },
  signInText: { fontSize: 14, fontFamily: FontFamily.regular },
});
