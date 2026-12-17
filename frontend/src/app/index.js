import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../constants/theme';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Uni-Connect</Text>
      <Text style={styles.subtitle}>Your campus connection starts here.</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open profile setup"
        onPress={() => router.push('/profile/setup')}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Set up profile</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1f2937',
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: 16,
    color: '#4b5563',
  },
  button: {
    minHeight: 56,
    marginTop: spacing.lg,
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: 28,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  buttonText: { color: colors.background, fontWeight: '700' },
});
