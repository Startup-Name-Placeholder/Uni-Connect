import { StyleSheet, Text, View } from 'react-native';
import { borders, colors, spacing, typography } from '../constants/theme';

export function InterestChip({ label, color = 'yellow', style }) {
  const dotColor = colors.interests[color];

  if (!dotColor) {
    throw new Error(`Unknown interest color: ${color}`);
  }

  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[styles.chip, { borderColor: dotColor }, style]}
    >
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderRadius: borders.pill,
    backgroundColor: colors.white,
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
