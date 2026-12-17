import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '../../components';
import { colors, spacing, typography } from '../../constants/theme';
import { requestEmailCode, verifyEmailCode } from '../../services/auth';

export default function EmailCodeScreen() {
  const { email: emailParam } = useLocalSearchParams();
  const email = Array.isArray(emailParam) ? emailParam[0] : emailParam;
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!email) {
      router.replace('/auth/email');
    }
  }, [email]);

  async function handleVerify() {
    if (!email) return;

    setErrorMessage('');
    setIsLoading(true);
    try {
      await verifyEmailCode(email, code);
      router.replace('/');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to verify the code.');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (!email) return;

    setErrorMessage('');
    setIsLoading(true);
    try {
      await requestEmailCode(email);
      setCode('');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to resend the code.');
    } finally {
      setIsLoading(false);
    }
  }

  if (!email) {
    return null;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.description}>
          Enter the 6-digit code sent to {email}.
        </Text>

        <TextInput
          accessibilityLabel="6-digit email code"
          autoComplete="one-time-code"
          autoFocus
          keyboardType="number-pad"
          maxLength={6}
          onChangeText={(value) => {
            setCode(value.replace(/\D/g, ''));
            setErrorMessage('');
          }}
          placeholder="000000"
          placeholderTextColor={colors.muted}
          returnKeyType="done"
          style={styles.input}
          textContentType="oneTimeCode"
          value={code}
          onSubmitEditing={handleVerify}
        />

        {errorMessage ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {errorMessage}
          </Text>
        ) : null}

        <Button
          disabled={isLoading || code.length !== 6}
          label={isLoading ? 'Verifying...' : 'Verify code'}
          onPress={handleVerify}
          style={styles.button}
        />
        {isLoading ? <ActivityIndicator color={colors.maroon} /> : null}
        <Pressable
          accessibilityRole="button"
          disabled={isLoading}
          hitSlop={8}
          onPress={handleResend}
          style={styles.resend}
        >
          <Text style={styles.resendText}>Resend code</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={isLoading}
          hitSlop={8}
          onPress={() => router.replace('/auth/email')}
          style={styles.back}
        >
          <Text style={styles.backText}>Change email</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  content: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  title: {
    color: colors.maroon,
    fontSize: 28,
    fontWeight: '700',
  },
  description: {
    marginBottom: spacing.md,
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 24,
  },
  input: {
    minHeight: 56,
    paddingHorizontal: spacing.md,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 8,
    color: colors.ink,
    fontSize: 24,
    letterSpacing: 8,
    textAlign: 'center',
  },
  error: {
    color: colors.primary,
    fontSize: typography.caption,
  },
  button: {
    marginTop: spacing.sm,
  },
  resend: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendText: {
    color: colors.maroon,
    fontSize: typography.body,
    fontWeight: '600',
  },
  back: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    color: colors.muted,
    fontSize: typography.body,
  },
});
