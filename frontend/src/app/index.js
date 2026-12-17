import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components';
import { colors, spacing } from '../constants/theme';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Uni-Connect</Text>
      <Text style={styles.subtitle}>Your campus connection starts here.</Text>
      <Button
        label="Sign in with university email"
        onPress={() => router.push('/auth/email')}
        style={styles.signInButton}
      />
      <Button
        label="Set up profile"
        variant="outline"
        onPress={() => router.push('/profile/setup')}
        style={styles.profileButton}
      />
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
  signInButton: {
    marginTop: spacing.lg,
  },
  profileButton: {
    marginTop: spacing.sm,
  },
});
