import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AuthError, AuthFrame, ScreenHeading } from '../../components/AuthFrame';
import { Button } from '../../components';
import { EmailCard } from '../../components/EmailCard';
import { colors, spacing, text } from '../../constants/theme';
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
    <AuthFrame
      footer={(
        <Button
          disabled={isLoading}
          label={isLoading ? 'Checking email...' : 'Continue'}
          onPress={handleContinue}
        />
      )}
      contentStyle={styles.content}
      onBack={() => router.replace('/')}
    >
      <ScreenHeading
        description="We will send you a 6-digit code to verify your email."
        large
        step="Step 1 of 2"
        title={mode === 'signup' ? 'Create your account.' : 'Sign in with your university email.'}
      />
      <EmailCard>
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
      </EmailCard>
      <AuthError message={errorMessage} />
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.xl, gap: spacing.xl },
  input: { ...text.field, height: 23, padding: 0, outlineWidth: 0 },
});
