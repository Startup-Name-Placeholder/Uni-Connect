import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import ProfileForm from '../../components/ProfileForm';
import { colors, spacing } from '../../constants/theme';

export default function ProfileSetupScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Set up your profile</Text>
      <ProfileForm onSaved={() => router.push('/interests')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  heading: {
    marginBottom: spacing.xl,
    color: colors.maroon,
    fontSize: 32,
    fontWeight: '700',
  },
});
