import { useEffect, useRef, useState } from 'react';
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
import { Button } from '../../components';
import { borders, colors, spacing, typography } from '../../constants/theme';
import { requestEmailCode, verifyEmailCode } from '../../services/auth';

const CODE_LENGTH = 6;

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
      router.replace('/');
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
    if (!email || isLoading) {
      return;
    }

    setErrorMessage('');
    setIsLoading(true);
    try {
      await requestEmailCode(email, mode);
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

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboard}
    >
      <AuthFrame contentStyle={styles.screen}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change email address"
          disabled={isLoading}
          hitSlop={8}
          onPress={() =>
            router.replace({
              pathname: '/auth/email',
              params: mode ? { mode } : undefined,
            })
          }
          style={styles.back}
        >
          <Text style={styles.backText}>Change email</Text>
        </Pressable>

        <BrandLogo />

        <View style={styles.heading}>
          <Text style={styles.step}>STEP 2 OF 2</Text>
          <Text accessibilityRole="header" style={styles.title}>
            Check your email.
          </Text>
          <Text style={styles.description}>
            Enter the 6-digit code sent to {email}.
          </Text>
        </View>

        <AuthError message={errorMessage} />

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
                if (
                  nativeEvent.key === 'Backspace' &&
                  !code[index] &&
                  index > 0
                ) {
                  inputRefs.current[index - 1]?.focus();
                }
              }}
              ref={(input) => {
                inputRefs.current[index] = input;
              }}
              selectionColor={colors.primary}
              style={[
                styles.codeInput,
                activeIndex === index && styles.activeCodeInput,
                errorMessage && styles.invalidCodeInput,
              ]}
              textContentType={index === 0 ? 'oneTimeCode' : 'none'}
              value={digit}
            />
          ))}
        </View>

        <Button
          disabled={isLoading || code.some((digit) => !digit)}
          label={isLoading ? 'Verifying...' : 'Verify'}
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

        <Text style={styles.footnote}>
          If the email is not in your inbox, check your spam folder.
        </Text>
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
  codeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  codeInput: {
    flex: 1,
    maxWidth: 52,
    minWidth: 40,
    height: 56,
    padding: 0,
    borderWidth: borders.width,
    borderColor: colors.grey,
    borderRadius: borders.radius,
    color: colors.ink,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  activeCodeInput: {
    borderColor: colors.primary,
  },
  invalidCodeInput: {
    borderColor: colors.primary,
  },
  button: {
    width: '100%',
  },
  resend: {
    minHeight: 44,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  resendText: {
    color: colors.maroon,
    fontSize: typography.body,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  footnote: {
    color: colors.muted,
    fontSize: typography.caption,
    lineHeight: 18,
    textAlign: 'center',
  },
});
