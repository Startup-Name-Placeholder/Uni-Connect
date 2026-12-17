import { ScrollView, StyleSheet, Text } from 'react-native';
import ProfileForm from '../../components/ProfileForm';
import { colors, spacing } from '../../constants/theme';

export default function ProfileEditScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Edit your profile</Text>
      <ProfileForm />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
    padding: spacing.sm,
  },
  heading: {
    marginBottom: spacing.lg,
    color: colors.maroon,
    fontSize: 32,
    fontWeight: '700',
  },
});
