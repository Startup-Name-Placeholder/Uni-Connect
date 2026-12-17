import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../constants/theme';
import { getInterests, saveInterests } from '../services/accountService';

export default function InterestsScreen() {
  const [interests, setInterests] = useState([]);
  const [selected, setSelected] = useState([]);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getInterests().then(setInterests);
  }, []);

  function toggleInterest(id) {
    setSelected((current) => (
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    ));
  }

  async function handleContinue() {
    if (selected.length < 3 || !adultConfirmed || !termsAccepted) {
      setMessage('Select at least 3 interests, confirm 18+, and accept the terms.');
      return;
    }

    try {
      await saveInterests(selected, adultConfirmed, termsAccepted ? new Date().toISOString() : null);
      setMessage('Interests and confirmations saved.');
    } catch (error) {
      setMessage(error.message || 'Could not save. Please retry.');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Choose interests</Text>
      <Text style={styles.caption}>Select at least 3.</Text>
      {interests.length === 0 ? (
        <Text style={styles.empty}>Interests are unavailable. Please retry.</Text>
      ) : (
        <View style={styles.interests}>
          {interests.map((interest) => {
            const active = selected.includes(interest.id);
            return (
              <Pressable
                key={interest.id}
                accessibilityRole="checkbox"
                accessibilityLabel={`${interest.name} interest`}
                accessibilityState={{ checked: active }}
                onPress={() => toggleInterest(interest.id)}
                style={[styles.interest, active && styles.interestActive]}
              >
                <View style={[styles.dot, { backgroundColor: interest.colour }]} />
                <Text style={styles.interestText}>{interest.name}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel="I confirm that I am 18 or older"
        accessibilityState={{ checked: adultConfirmed }}
        onPress={() => setAdultConfirmed((current) => !current)}
        style={styles.checkRow}
      >
        <Text style={styles.checkbox}>{adultConfirmed ? '☑' : '☐'}</Text>
        <Text>I confirm that I am 18 or older</Text>
      </Pressable>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel="Accept terms and conditions"
        accessibilityState={{ checked: termsAccepted }}
        onPress={() => setTermsAccepted((current) => !current)}
        style={styles.checkRow}
      >
        <Text style={styles.checkbox}>{termsAccepted ? '☑' : '☐'}</Text>
        <Text>Accept Terms & Conditions (placeholder)</Text>
      </Pressable>

      {message ? <Text style={styles.message}>{message}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Continue"
        onPress={handleContinue}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonText}>Continue</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: colors.background, padding: spacing.sm },
  heading: { color: colors.maroon, fontSize: 32, fontWeight: '700' },
  caption: { marginTop: spacing.xs, marginBottom: spacing.sm },
  empty: { marginVertical: spacing.sm },
  interests: { gap: spacing.xs, marginBottom: spacing.sm },
  interest: {
    minHeight: 48,
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  interestActive: { backgroundColor: '#F3F4F6' },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, marginRight: spacing.xs },
  interestText: { color: colors.text, fontWeight: '600' },
  checkRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs },
  checkbox: { width: 32, fontSize: 20 },
  message: { color: colors.maroon, marginVertical: spacing.sm },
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
  buttonText: { color: colors.background, fontWeight: '700' },
});
