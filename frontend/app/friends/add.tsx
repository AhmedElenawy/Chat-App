import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useAddFriend } from '@/hooks/useFriends';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { spacing, rounded, colors, typography } from '@/constants/theme';

export default function AddFriendScreen() {
  const router = useRouter();

  const [method, setMethod] = useState<'id' | 'email' | 'phone'>('email');
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const addMutation = useAddFriend();

  const handleAdd = () => {
    if (!value.trim()) {
      setError(`Enter an ${method}`);
      return;
    }
    setError(null);
    addMutation.mutate(
      { method, value: method === 'id' ? parseInt(value.trim(), 10) : value.trim().toLowerCase() },
      {
        onSuccess: () => {
          router.replace('/(tabs)/friends');
        },
        onError: (err: any) =>
          setError(
            err?.response?.data?.[0] ?? err?.response?.data?.error ?? 'Failed to add friend.',
          ),
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <Text style={[typography.headingLg, { color: colors.textPrimary, marginBottom: spacing.xl }]}>Add Friend</Text>

        <View
          style={[styles.tabs, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          {(['email', 'phone', 'id'] as const).map((m) => (
            <Pressable
              key={m}
              style={[styles.tab, method === m && { backgroundColor: colors.primary }]}
              onPress={() => {
                setMethod(m);
                setValue('');
                setError(null);
              }}
            >
              <Text
                style={[
                  typography.bodySmMedium,
                  { color: method === m ? colors.textOnPrimary : colors.textPrimary },
                ]}
              >
                {m.toUpperCase()}
              </Text>
            </Pressable>
          ))}
        </View>

        {error && (
          <View style={[styles.err, { borderColor: colors.error, backgroundColor: colors.primarySoft }]}>
            <Text style={[typography.caption, { color: colors.error }]}>
              {error}
            </Text>
          </View>
        )}

        <Input
          label={method}
          value={value}
          onChangeText={setValue}
          placeholder={`Enter friend's ${method}`}
          keyboardType={
            method === 'email' ? 'email-address' : method === 'phone' ? 'phone-pad' : 'number-pad'
          }
          autoCapitalize="none"
        />

        <Button title="Add Friend" onPress={handleAdd} loading={addMutation.isPending} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl, paddingTop: spacing.xxl },
  tabs: {
    flexDirection: 'row',
    borderRadius: rounded.md,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.xl,
  },
  tab: { flex: 1, paddingVertical: spacing.sm, alignItems: 'center' },
  err: { padding: spacing.base, borderWidth: 1, borderRadius: rounded.sm, marginBottom: spacing.base },
});
