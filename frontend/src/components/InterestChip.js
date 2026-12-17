import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing } from '../constants/theme';

export function InterestChip({
  label,
  color = 'yellow',
  selected = false,
  onPress,
  accessibilityLabel,
  style,
}) {
  const dotColor = /^#[0-9A-F]{6}$/i.test(color) ? color : (colors.interests[color] ?? colors.primary);
  const Container = onPress ? Pressable : View;

  return (
    <Container
      accessible
      accessibilityLabel={accessibilityLabel ?? `${label} interest`}
      accessibilityRole={onPress ? 'checkbox' : undefined}
      accessibilityState={onPress ? { checked: selected } : undefined}
      hitSlop={onPress ? 4 : undefined}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected, style]}
    >
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Container>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 999,
    backgroundColor: colors.chip,
  },
  selected: { borderColor: colors.maroon, backgroundColor: colors.softRed },
  dot: { width: 10, height: 10, borderRadius: 5 },
  label: { fontFamily: fonts.semiBold, fontSize: 13, lineHeight: 20, color: colors.ink },
  selectedLabel: { fontFamily: fonts.bold, color: colors.maroon },
});
