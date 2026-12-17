import { Pressable, StyleSheet, Text } from 'react-native';
import { borders, colors, spacing, typography } from '../constants/theme';

const variants = {
  primary: {
    button: { backgroundColor: colors.primary },
    label: { color: colors.white },
  },
  secondary: {
    button: { backgroundColor: colors.softRed },
    label: { color: colors.maroon },
  },
  outline: {
    button: { backgroundColor: colors.white },
    label: { color: colors.ink },
  },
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
      style={[
        styles.button,
        selectedVariant.button,
        disabled && styles.disabled,
        style,
      ]}
    >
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
    borderWidth: borders.width,
    borderColor: colors.ink,
    borderRadius: borders.pill,
  },
  label: {
    fontSize: typography.body,
    fontWeight: '700',
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
});
