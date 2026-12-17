import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, text } from '../constants/theme';
import { Card } from './Card';
import { CompassIcon } from './icons';

export function EmailCard({ children }) {
  return (
    <Card contentStyle={styles.content}>
      <View style={styles.body}>
        <Text style={text.fieldLabel}>University email</Text>
        {children}
      </View>
      <View style={styles.badge}>
        <CompassIcon />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.gutter },
  body: { flex: 1, gap: 3 },
  badge: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.softRed },
});
