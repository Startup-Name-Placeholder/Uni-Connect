import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AuthError, AuthFrame, BrandLogo } from '../components/AuthFrame';
import { Button } from '../components';
import { borders, colors, spacing, typography } from '../constants/theme';

const CODE_LENGTH = 6;

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

function getRouteError(error) {
  if (error === 'invalid-code') {
    return 'That code is incorrect. Check it and try again.';
  }

  if (error === 'network') {
    return 'No connection. Check your internet connection and try again.';
  }

  return '';
}

export default function CodeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = firstParam(params.email) || 'your university email';
  const inputRefs = useRef([]);
  const [code, setCode] = useState(Array(CODE_LENGTH).fill(''));
  const [activeIndex, setActiveIndex] = useState(0);
  const [inputError, setInputError] = useState('');
  const [routeError, setRouteError] = useState(
    getRouteError(firstParam(params.error)),
  );

  function updateCode(value, index) {
    const digits = value.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setInputError('');
    setRouteError('');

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

  function verifyCode() {
    if (code.some((digit) => !digit)) {
      setInputError('Enter all 6 digits.');
      return;
    }

    setInputError('Email verification is not connected yet.');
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
        <Text style={styles.step}>STEP 2 OF 2</Text>
        <Text accessibilityRole="header" style={styles.title}>
          Check your email.
        </Text>
        <Text style={styles.subtitle}>
          Enter the 6-digit verification code for {email}.
        </Text>
      </View>

      <AuthError message={routeError || inputError} />

      <View
        accessibilityLabel="6-digit verification code"
        style={styles.codeRow}
      >
        {code.map((digit, index) => (
          <TextInput
            key={index}
            accessibilityLabel={`Code digit ${index + 1} of ${CODE_LENGTH}`}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            autoCorrect={false}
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
              (routeError || inputError) && styles.invalidCodeInput,
            ]}
            textContentType={index === 0 ? 'oneTimeCode' : 'none'}
            value={digit}
          />
        ))}
      </View>

      <Button label="Verify" onPress={verifyCode} />

      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setInputError('Email delivery is not connected yet.');
          setRouteError('');
        }}
        style={styles.resend}
      >
        <Text style={styles.resendText}>Resend code</Text>
      </Pressable>

      <Text style={styles.footnote}>
        If the email is not in your inbox, check your spam folder.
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
