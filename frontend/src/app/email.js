import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AuthError, AuthFrame, BrandLogo } from '../components/AuthFrame';
import { Button, Card } from '../components';
import { colors, spacing, typography } from '../constants/theme';

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

function getRouteError(error) {
  if (error === 'unsupported-domain') {
    return 'That university email domain is not supported. Try your university address.';
  }

  if (error === 'network') {
    return 'No connection. Check your internet connection and try again.';
  }

  return '';
}

export default function EmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const mode = firstParam(params.mode) === 'login' ? 'login' : 'signup';
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [routeError, setRouteError] = useState(
    getRouteError(firstParam(params.error)),
  );

  function continueToCode() {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setEmailError('Enter your university email address.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setEmailError('Enter a valid email address.');
      return;
    }

    router.push({
      pathname: '/code',
      params: { email: normalizedEmail, mode },
    });
  }

  return (
    <AuthFrame contentStyle={styles.screen}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={() => router.back()}
        style={styles.back}
      >
        <Text style={styles.backLabel}>Back</Text>
      </Pressable>

      <BrandLogo />

      <View style={styles.heading}>
        <Text style={styles.step}>STEP 1 OF 2</Text>
        <Text accessibilityRole="header" style={styles.title}>
          Your university email
        </Text>
        <Text style={styles.subtitle}>
          We use your university email to help keep Uni+Connect for students.
        </Text>
      </View>

      <AuthError message={routeError || emailError} />

      <Card contentStyle={styles.inputCard}>
        <Text style={styles.inputLabel}>UNIVERSITY EMAIL</Text>
        <TextInput
          accessibilityLabel="University email address"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          onChangeText={(value) => {
            setEmail(value);
            setEmailError('');
            setRouteError('');
          }}
          onSubmitEditing={continueToCode}
          placeholder="name@university.edu"
          placeholderTextColor={colors.muted}
          returnKeyType="go"
          selectionColor={colors.primary}
          style={styles.input}
          textContentType="emailAddress"
          value={email}
        />
      </Card>

      <Button label="Continue" onPress={continueToCode} />

      <Text style={styles.footnote}>
        A 6-digit verification code is part of the next step.
      </Text>
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.lg,
  },
  back: {
    minHeight: 44,
    minWidth: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  backLabel: {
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
  subtitle: {
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 24,
  },
  inputCard: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  inputLabel: {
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
  footnote: {
    color: colors.muted,
    fontSize: typography.caption,
    lineHeight: 18,
    textAlign: 'center',
  },
});
