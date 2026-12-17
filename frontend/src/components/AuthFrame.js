import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { borders, colors, spacing, typography } from '../constants/theme';

export function AuthFrame({ children, contentStyle }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[styles.content, contentStyle]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function BrandLogo() {
  return (
    <Text accessibilityRole="header" style={styles.logo}>
      <Text style={styles.logoUni}>Uni+</Text>
      <Text style={styles.logoConnect}>Connect</Text>
    </Text>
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
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  logo: {
    alignSelf: 'center',
    fontSize: typography.title,
    fontWeight: '800',
    letterSpacing: -1,
  },
  logoUni: {
    color: colors.primary,
  },
  logoConnect: {
    color: colors.maroon,
  },
  error: {
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: borders.radius,
    backgroundColor: colors.softRed,
  },
  errorText: {
    color: colors.maroon,
    fontSize: typography.body,
  },
});
