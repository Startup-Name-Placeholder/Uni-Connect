import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, shadows, spacing, text } from '../constants/theme';
import { BackIcon } from './icons';

// Screen shell: app bar, scrolling body and an optional pinned footer.
// footerGap is the distance from the bottom of the Figma frame to the footer.
export function AuthFrame({ children, footer, footerGap = 48, onBack, contentStyle }) {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.column}
      >
        <View style={styles.appBar}>
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
              onPress={onBack}
              style={styles.back}
            >
              <BackIcon />
            </Pressable>
          ) : null}
          <BrandLogo />
        </View>
        <ScrollView
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
        {footer ? (
          <View
            style={[styles.footer, { paddingBottom: Math.max(footerGap, insets.bottom + 12) }]}
          >
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function BrandLogo() {
  return (
    <Text accessibilityRole="header" style={styles.logo}>
      <Text style={styles.logoUni}>Uni+</Text>
      Connect
    </Text>
  );
}

export function ScreenHeading({ step, title, description, large = false }) {
  return (
    <View>
      {step ? (
        <View style={styles.stepRow}>
          <View style={styles.stepDot} />
          <Text style={styles.step}>{step}</Text>
        </View>
      ) : null}
      <Text accessibilityRole="header" style={[styles.title, large && styles.titleLarge]}>
        {title}
      </Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

export function AuthError({ message }) {
  if (!message) {
    return null;
  }

  return (
    <View accessibilityRole="alert" style={styles.error}>
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  column: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
  appBar: { height: 56, alignItems: 'center', justifyContent: 'center' },
  back: {
    position: 'absolute',
    left: spacing.gutter,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: colors.white,
    boxShadow: shadows.button,
  },
  content: { flexGrow: 1, paddingHorizontal: spacing.gutter },
  footer: { paddingHorizontal: spacing.gutter, paddingTop: spacing.sm, gap: spacing.md },
  logo: { fontFamily: fonts.extraBold, fontSize: 24, lineHeight: 32, letterSpacing: -1.05, color: colors.ink },
  logoUni: { color: colors.primary },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.maroon },
  step: { ...text.eyebrow, color: colors.maroon },
  title: { fontFamily: fonts.extraBold, fontSize: 32, lineHeight: 36, letterSpacing: -1.2, color: colors.ink, marginTop: spacing.sm },
  titleLarge: { fontSize: 36, lineHeight: 40, letterSpacing: -1.5, marginTop: 12 },
  description: { ...text.small, marginTop: spacing.sm },
  error: { padding: spacing.md, borderRadius: 16, backgroundColor: colors.softRed },
  errorText: { ...text.small, color: colors.maroon },
});
