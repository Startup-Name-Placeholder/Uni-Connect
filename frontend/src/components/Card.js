import { StyleSheet, View } from 'react-native';
import { borders, colors, spacing } from '../constants/theme';

export function Card({ children, style, contentStyle, ...viewProps }) {
  return (
    <View {...viewProps} style={[styles.card, style]}>
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.ink,
    borderWidth: borders.width,
    borderRadius: borders.radius,
  },
  content: {
    padding: spacing.md,
  },
});
