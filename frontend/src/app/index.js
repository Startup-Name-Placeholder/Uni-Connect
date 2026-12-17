import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandLogo } from '../components/AuthFrame';
import { Button } from '../components';
import { HeroArt } from '../components/icons';
import { colors, fonts, shadows, spacing, text } from '../constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  function openEmail(mode) {
    router.push({ pathname: '/auth/email', params: { mode } });
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(48, insets.bottom + 12) }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <BrandLogo />
        </View>

        <View style={styles.hero}>
          <LinearGradient
            colors={[colors.primary, colors.maroon]}
            end={{ x: 1.12, y: 0.19 }}
            start={{ x: -0.12, y: 0.81 }}
            style={styles.heroGradient}
          />
          <View style={styles.heroArt}>
            <HeroArt />
          </View>
          <View style={styles.eyebrowRow}>
            <View style={styles.dot} />
            <Text style={styles.eyebrow}>Campus quests</Text>
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>{'Find your\npeople.'}</Text>
            <Text style={styles.heroDescription}>{'Meet new people who share\nyour interests.'}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Button label="Sign up" onPress={() => openEmail('signup')} />
          <Button label="Log in" onPress={() => openEmail('login')} variant="secondary" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: spacing.gutter,
  },
  header: { height: 72, paddingBottom: spacing.md, alignItems: 'center', justifyContent: 'center' },
  hero: {
    height: 400,
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderRadius: 28,
    boxShadow: shadows.primary,
  },
  heroGradient: { ...StyleSheet.absoluteFill, borderRadius: 28 },
  heroArt: { position: 'absolute', top: 0, right: 0, pointerEvents: 'none' },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.white },
  eyebrow: { ...text.eyebrow, color: colors.white },
  heroCopy: { gap: spacing.sm, paddingBottom: spacing.gutter },
  heroTitle: { fontFamily: fonts.extraBold, fontSize: 43, lineHeight: 44, letterSpacing: -2, color: colors.white },
  heroDescription: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: colors.heroText },
  actions: { flexGrow: 1, justifyContent: 'flex-end', gap: spacing.md, paddingTop: spacing.xl },
});
