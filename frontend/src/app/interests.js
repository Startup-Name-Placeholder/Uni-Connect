import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, InterestChip } from '../components';
import { colors, spacing } from '../constants/theme';
import { getInterests, saveInterests } from '../services/accountService';

export default function InterestsScreen() {
  const [interests, setInterests] = useState([]);
  const [selected, setSelected] = useState([]);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');
  const [attempted, setAttempted] = useState(false);

  async function loadInterests() {
    setLoadError('');
    setMessage('');
    try {
      setInterests(await getInterests());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load interests.');
    }
  }

  useEffect(() => {
    getInterests()
      .then(setInterests)
      .catch((error) => {
        setLoadError(error instanceof Error ? error.message : 'Could not load interests.');
      });
  }, []);

  function toggleInterest(id) {
    setSelected((current) => (
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    ));
  }

  async function handleContinue() {
    setAttempted(true);
    if (selected.length < 3 || !adultConfirmed || !termsAccepted) {
      setMessage('Complete the highlighted requirements.');
      return;
    }

    try {
      await saveInterests(selected, adultConfirmed, new Date().toISOString());
      router.replace('/');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save. Please retry.');
    }
  }

  const interestsMissing = attempted && selected.length < 3;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Choose interests</Text>
      <Text style={[styles.caption, interestsMissing && styles.missing]}>
        Select at least 3.
      </Text>

      {loadError ? (
        <View style={styles.error}>
          <Text style={styles.errorText}>{loadError}</Text>
          <Button label="Retry" variant="outline" onPress={loadInterests} />
        </View>
      ) : interests.length === 0 ? (
        <Text style={styles.empty}>No interests available.</Text>
      ) : (
        <View style={styles.interests}>
          {interests.map((interest) => (
            <InterestChip
              key={interest.id}
              label={interest.name}
              color={interest.colour}
              selected={selected.includes(interest.id)}
              onPress={() => toggleInterest(interest.id)}
            />
          ))}
        </View>
      )}

      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel="I confirm that I am 18 or older"
        accessibilityState={{ checked: adultConfirmed }}
        onPress={() => setAdultConfirmed((current) => !current)}
        style={[
          styles.checkRow,
          attempted && !adultConfirmed && styles.checkMissing,
        ]}
      >
        <Text style={styles.checkbox}>{adultConfirmed ? '☑' : '☐'}</Text>
        <Text>I confirm that I am 18 or older</Text>
      </Pressable>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel="Accept terms and conditions"
        accessibilityState={{ checked: termsAccepted }}
        onPress={() => setTermsAccepted((current) => !current)}
        style={[
          styles.checkRow,
          attempted && !termsAccepted && styles.checkMissing,
        ]}
      >
        <Text style={styles.checkbox}>{termsAccepted ? '☑' : '☐'}</Text>
        <Text>Accept Terms & Conditions (placeholder)</Text>
      </Pressable>

      {message ? <Text style={styles.message}>{message}</Text> : null}
      <Button
        label="Continue"
        onPress={handleContinue}
        accessibilityLabel="Continue"
      />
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
  heading: { color: colors.maroon, fontSize: 32, fontWeight: '700' },
  caption: { marginTop: spacing.sm, marginBottom: spacing.md },
  missing: { color: colors.primary },
  empty: { marginVertical: spacing.md },
  error: { gap: spacing.sm, marginVertical: spacing.md },
  errorText: { color: colors.primary },
  interests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  checkRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  checkMissing: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  checkbox: { width: 32, fontSize: 20 },
  message: { color: colors.primary, marginVertical: spacing.md },
});
