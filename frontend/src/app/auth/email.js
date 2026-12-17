import { useState } from 'react';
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
import { router } from 'expo-router';
import { Button } from '../../components';
import { colors, spacing, typography } from '../../constants/theme';
import { requestEmailCode } from '../../services/auth';

export default function EmailSignInScreen() {
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleContinue() {
    setErrorMessage('');
    setIsLoading(true);

    try {
      const normalizedEmail = await requestEmailCode(email);
      router.push({
        pathname: '/auth/code',
        params: { email: normalizedEmail },
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to send a sign-in code.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <View style={styles.content}>
        <Text style={styles.logo}>
          <Text style={styles.logoUni}>Uni</Text>
          <Text style={styles.logoConnect}>+Connect</Text>
        </Text>
        <Text style={styles.title}>Sign in with your university email</Text>
        <Text style={styles.description}>
          We’ll send you a 6-digit code to verify your email.
        </Text>

        <Text style={styles.label}>University email</Text>
        <TextInput
          accessibilityLabel="University email"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          onChangeText={(value) => {
            setEmail(value);
            setErrorMessage('');
          }}
          placeholder="name@university.edu"
          placeholderTextColor={colors.muted}
          returnKeyType="done"
          style={styles.input}
          textContentType="emailAddress"
          value={email}
          onSubmitEditing={handleContinue}
        />

        {errorMessage ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {errorMessage}
          </Text>
        ) : null}

        <Button
          disabled={isLoading || !email.trim()}
          label={isLoading ? 'Checking email...' : 'Continue'}
          onPress={handleContinue}
          style={styles.button}
        />
        {isLoading ? <ActivityIndicator color={colors.maroon} /> : null}
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => router.replace('/')}
          style={styles.back}
        >
          <Text style={styles.backText}>Back</Text>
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
  logo: {
    marginBottom: spacing.md,
    fontSize: typography.title,
    fontWeight: '800',
  },
  logoUni: {
    color: colors.primary,
  },
  logoConnect: {
    color: colors.maroon,
  },
  title: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '700',
  },
  description: {
    marginBottom: spacing.md,
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 24,
  },
  label: {
    color: colors.ink,
    fontSize: typography.body,
    fontWeight: '600',
  },
  input: {
    minHeight: 56,
    paddingHorizontal: spacing.md,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 8,
    color: colors.ink,
    fontSize: typography.body,
  },
  error: {
    color: colors.primary,
    fontSize: typography.caption,
  },
  button: {
    marginTop: spacing.sm,
  },
  back: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    color: colors.maroon,
    fontSize: typography.body,
    fontWeight: '600',
  },
});
