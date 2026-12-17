import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AuthFrame, BrandLogo } from '../components/AuthFrame';
import { Button, Card } from '../components';
import { borders, colors, spacing, typography } from '../constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <AuthFrame contentStyle={styles.screen}>
      <BrandLogo />

      <Card style={styles.hero} contentStyle={styles.heroContent}>
        <Text style={styles.heroEyebrow}>YOUR CAMPUS, YOUR PEOPLE</Text>
        <Text style={styles.heroTitle}>Find your people.</Text>
        <Text style={styles.heroDescription}>
          Meet people with shared interests and make campus feel like home.
        </Text>
      </Card>

      <View style={styles.actions}>
        <Button
          label="Sign up"
          onPress={() =>
            router.push({ pathname: '/email', params: { mode: 'signup' } })
          }
        />
        <Button
          label="Log in"
          variant="outline"
          onPress={() =>
            router.push({ pathname: '/email', params: { mode: 'login' } })
          }
        />
      </View>

      <Text style={styles.footer}>
        Built for finding your people and exploring campus together.
      </Text>
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  screen: {
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  hero: {
    flexGrow: 1,
    justifyContent: 'center',
    minHeight: 300,
    borderRadius: borders.radius * 3,
    backgroundColor: colors.primary,
  },
  heroContent: {
    padding: spacing.lg,
  },
  heroEyebrow: {
    color: colors.white,
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  heroTitle: {
    marginTop: spacing.md,
    color: colors.white,
    fontSize: 40,
    fontWeight: '800',
    lineHeight: 46,
  },
  heroDescription: {
    marginTop: spacing.md,
    color: colors.white,
    fontSize: typography.body,
    lineHeight: 24,
  },
  actions: {
    gap: spacing.sm,
  },
  footer: {
    color: colors.muted,
    fontSize: typography.caption,
    lineHeight: 18,
    textAlign: 'center',
  },
});
