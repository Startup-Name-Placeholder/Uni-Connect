import { StyleSheet, View } from 'react-native';
import { colors, shadows, spacing } from '../constants/theme';

export function Card({ children, style, contentStyle, ...viewProps }) {
  return (
    <View {...viewProps} style={[styles.card, style]}>
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 28, boxShadow: shadows.card },
  content: { padding: spacing.md },
});
