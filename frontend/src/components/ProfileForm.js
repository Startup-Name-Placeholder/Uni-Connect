import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, spacing } from '../constants/theme';
import { getProfile, saveProfile } from '../services/accountService';

export default function ProfileForm({ onSaved }) {
  const [profile, setProfile] = useState({
    photo_url: '',
    name: '',
    major: '',
    year: '',
  });
  const [missing, setMissing] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    getProfile().then((saved) => {
      if (active) {
        setProfile({
          photo_url: saved.photo_url || '',
          name: saved.name || '',
          major: saved.major || '',
          year: saved.year ? String(saved.year) : '',
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave() {
    const required = ['name', 'major', 'year'];
    const nextMissing = required.filter((field) => !String(profile[field] || '').trim());
    setMissing(nextMissing);
    if (nextMissing.length) {
      setMessage('Complete the highlighted fields.');
      return;
    }

    try {
      await saveProfile({ ...profile, year: Number(profile.year) });
      setMessage('Profile saved.');
      onSaved?.();
    } catch (error) {
      setMessage(error.message === 'Points and verified status cannot be edited.'
        ? 'Points and verified status are managed by Uni+Connect.'
        : 'Could not save the profile. Please retry.');
    }
  }

  function fieldStyle(field) {
    return [styles.input, missing.includes(field) && styles.inputMissing];
  }

  return (
    <View style={styles.form}>
      <Text style={styles.label}>Photo URL (UC-11 upload pending)</Text>
      <TextInput
        value={profile.photo_url}
        onChangeText={(photo_url) => setProfile((current) => ({ ...current, photo_url }))}
        style={styles.input}
        placeholder="https://..."
        accessibilityLabel="Profile photo URL"
        autoCapitalize="none"
      />

      {[
        ['name', 'Name'],
        ['major', 'Major'],
        ['year', 'Year'],
      ].map(([field, label]) => (
        <View key={field}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            value={profile[field]}
            onChangeText={(value) => setProfile((current) => ({ ...current, [field]: value }))}
            style={fieldStyle(field)}
            placeholder={label}
            accessibilityLabel={label}
            keyboardType={field === 'year' ? 'number-pad' : 'default'}
          />
        </View>
      ))}

      {message ? <Text style={styles.message}>{message}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Save profile"
        onPress={handleSave}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonText}>Save profile</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.sm },
  label: { marginBottom: 6, color: colors.text, fontWeight: '600' },
  input: {
    minHeight: 48,
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.background,
  },
  inputMissing: { borderColor: colors.red },
  message: { color: colors.maroon },
  button: {
    minHeight: 56,
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: 28,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: { opacity: 0.8 },
  buttonText: { color: colors.background, fontWeight: '700', fontSize: 16 },
});
