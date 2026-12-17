import { Pressable, StyleSheet, Text, View } from 'react-native';
import { borders, colors, spacing, typography } from '../constants/theme';

export function InterestChip({
  label,
  color = 'yellow',
  selected = false,
  onPress,
  accessibilityLabel,
  style,
}) {
  const dotColor = /^#[0-9A-F]{6}$/i.test(color) ? color : colors.interests[color];

  if (!dotColor) {
    throw new Error(`Unknown interest color: ${color}`);
  }

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? `${label} interest`}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.chip, { borderColor: dotColor }, selected && styles.selected, style]}
    >
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderRadius: borders.pill,
    backgroundColor: colors.white,
  },
  selected: {
    backgroundColor: '#F3F4F6',
  },
  dot: {
    width: 8,
    height: 8,
    marginRight: spacing.xs,
    borderRadius: borders.pill,
  },
  label: {
    color: colors.ink,
    fontSize: typography.caption,
  },
});
