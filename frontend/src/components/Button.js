import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts, gradients, shadows, spacing } from '../constants/theme';

const variants = {
  primary: { button: { boxShadow: shadows.primary }, label: { color: colors.white } },
  secondary: { button: { backgroundColor: colors.softRed }, label: { color: colors.maroon } },
  outline: { button: { backgroundColor: 'transparent' }, label: { color: colors.maroon } },
};

export function Button({
  label,
  variant = 'primary',
  disabled = false,
  onPress,
  style,
  textStyle,
  accessibilityLabel,
  ...pressableProps
}) {
  const selectedVariant = variants[variant];

  if (!selectedVariant) {
    throw new Error(`Unknown button variant: ${variant}`);
  }

  return (
    <Pressable
      {...pressableProps}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        selectedVariant.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {variant === 'primary' ? (
        <LinearGradient {...gradients.primary} style={styles.gradient} />
      ) : null}
      <Text style={[styles.label, selectedVariant.label, textStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: 999,
  },
  gradient: { ...StyleSheet.absoluteFill, borderRadius: 999 },
  label: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24, textAlign: 'center' },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
});
