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
import { router, useLocalSearchParams } from 'expo-router';
import { AuthError, AuthFrame, BrandLogo } from '../../components/AuthFrame';
import { Button, Card } from '../../components';
import { colors, spacing, typography } from '../../constants/theme';
import { requestEmailCode } from '../../services/auth';

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default function EmailSignInScreen() {
  const params = useLocalSearchParams();
  const mode = firstParam(params.mode) === 'signup' ? 'signup' : 'login';
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleContinue() {
    if (isLoading) {
      return;
    }

    setErrorMessage('');
    setIsLoading(true);

    try {
      const normalizedEmail = await requestEmailCode(email, mode);
      router.push({
        pathname: '/auth/code',
        params: { email: normalizedEmail, mode },
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to send a sign-in code.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboard}
    >
      <AuthFrame contentStyle={styles.screen}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
          onPress={() => router.replace('/')}
          style={styles.back}
        >
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <BrandLogo />

        <View style={styles.heading}>
          <Text style={styles.step}>STEP 1 OF 2</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {mode === 'signup'
              ? 'Create your account'
              : 'Sign in with your university email'}
          </Text>
          <Text style={styles.description}>
            We will send you a 6-digit code to verify your email.
          </Text>
        </View>

        <Card contentStyle={styles.inputCard}>
          <Text style={styles.label}>UNIVERSITY EMAIL</Text>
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
            onSubmitEditing={handleContinue}
            placeholder="name@university.edu"
            placeholderTextColor={colors.muted}
            returnKeyType="go"
            selectionColor={colors.primary}
            style={styles.input}
            textContentType="emailAddress"
            value={email}
          />
        </Card>

        <AuthError message={errorMessage} />

        <Button
          disabled={isLoading || !email.trim()}
          label={isLoading ? 'Checking email...' : 'Continue'}
          onPress={handleContinue}
          style={styles.button}
        />
        {isLoading ? <ActivityIndicator color={colors.maroon} /> : null}
      </AuthFrame>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },
  screen: {
    justifyContent: 'center',
    gap: spacing.lg,
  },
  back: {
    minHeight: 44,
    minWidth: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  backText: {
    color: colors.maroon,
    fontSize: typography.body,
    fontWeight: '600',
  },
  heading: {
    gap: spacing.sm,
  },
  step: {
    color: colors.maroon,
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: colors.ink,
    fontSize: typography.title,
    fontWeight: '800',
  },
  description: {
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 24,
  },
  inputCard: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  label: {
    color: colors.muted,
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  input: {
    minHeight: 44,
    padding: 0,
    color: colors.ink,
    fontSize: typography.body,
  },
  button: {
    width: '100%',
  },
});
