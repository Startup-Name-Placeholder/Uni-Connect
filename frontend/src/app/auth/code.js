import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AuthError, AuthFrame, ScreenHeading } from '../../components/AuthFrame';
import { Button } from '../../components';
import { EmailCard } from '../../components/EmailCard';
import { colors, fonts, shadows, spacing, text } from '../../constants/theme';
import { requestEmailCode, verifyEmailCode } from '../../services/auth';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default function EmailCodeScreen() {
  const params = useLocalSearchParams();
  const email = firstParam(params.email);
  const mode = firstParam(params.mode) === 'signup' ? 'signup' : 'login';
  const inputRefs = useRef([]);
  const [code, setCode] = useState(Array(CODE_LENGTH).fill(''));
  const [activeIndex, setActiveIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  useEffect(() => {
    if (!email) {
      router.replace({
        pathname: '/auth/email',
        params: mode ? { mode } : undefined,
      });
    }
  }, [email, mode]);

  function updateCode(value, index) {
    const digits = value.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setErrorMessage('');

    if (digits.length > 1) {
      const nextCode = Array(CODE_LENGTH).fill('');
      digits.split('').forEach((digit, offset) => {
        nextCode[offset] = digit;
      });
      setCode(nextCode);
      const nextIndex = Math.min(digits.length, CODE_LENGTH - 1);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    setCode((currentCode) => {
      const nextCode = [...currentCode];
      nextCode[index] = digits;
      return nextCode;
    });

    if (digits && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  async function handleVerify() {
    if (!email || isLoading) {
      return;
    }

    const enteredCode = code.join('');
    if (!/^\d{6}$/.test(enteredCode)) {
      setErrorMessage('Enter the 6-digit code from your email.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);
    try {
      await verifyEmailCode(email, enteredCode);
      router.replace(mode === 'signup' ? '/profile/setup' : '/');
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to verify the code.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (!email || isLoading || secondsLeft > 0) {
      return;
    }

    setErrorMessage('');
    setIsLoading(true);
    try {
      await requestEmailCode(email, mode);
      setSecondsLeft(RESEND_SECONDS);
      setCode(Array(CODE_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to resend the code.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (!email) {
    return null;
  }

  const canResend = !isLoading && secondsLeft <= 0;

  return (
    <AuthFrame
      contentStyle={styles.content}
      footer={(
        <Button
          disabled={isLoading}
          label={isLoading ? 'Verifying...' : 'Verify'}
          onPress={handleVerify}
        />
      )}
      onBack={() => router.replace({ pathname: '/auth/email', params: { mode } })}
    >
      <ScreenHeading
        description="We sent a 6-digit code to your university address."
        large
        step="Step 1 of 2"
        title="Check your email."
      />

      <EmailCard>
        <Text numberOfLines={1} style={text.field}>{email}</Text>
      </EmailCard>

      <View style={styles.codeBlock}>
        <Text style={styles.codeLabel}>Enter the 6-digit code</Text>
        <View style={styles.codeRow}>
          {code.map((digit, index) => (
            <TextInput
              key={index}
              accessibilityLabel={`Code digit ${index + 1} of ${CODE_LENGTH}`}
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              autoCorrect={false}
              editable={!isLoading}
              keyboardType="number-pad"
              maxLength={index === 0 ? CODE_LENGTH : 1}
              onChangeText={(value) => updateCode(value, index)}
              onFocus={() => setActiveIndex(index)}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
                  inputRefs.current[index - 1]?.focus();
                }
              }}
              ref={(input) => {
                inputRefs.current[index] = input;
              }}
              selectionColor={colors.primary}
              style={[
                styles.codeInput,
                (activeIndex === index || errorMessage) && styles.activeCodeInput,
              ]}
              textContentType={index === 0 ? 'oneTimeCode' : 'none'}
              value={digit}
            />
          ))}
        </View>
      </View>

      <AuthError message={errorMessage} />

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canResend }}
        disabled={!canResend}
        hitSlop={12}
        onPress={handleResend}
        style={styles.resend}
      >
        <Text style={styles.resendText}>Resend code</Text>
        {secondsLeft > 0 ? (
          <Text style={text.small}>0:{String(secondsLeft).padStart(2, '0')}</Text>
        ) : null}
      </Pressable>
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.xl, gap: spacing.xl },
  codeBlock: { gap: spacing.md },
  codeLabel: { ...text.fieldLabel, textAlign: 'center' },
  codeRow: { flexDirection: 'row', gap: spacing.sm },
  codeInput: {
    flex: 1,
    minWidth: 0,
    height: 64,
    padding: 0,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 16,
    backgroundColor: colors.white,
    boxShadow: shadows.cell,
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 24,
    textAlign: 'center',
    outlineWidth: 0,
  },
  activeCodeInput: { borderColor: colors.primary },
  resend: { flexDirection: 'row', alignSelf: 'center', gap: 6 },
  resendText: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 20, color: colors.maroon },
});
