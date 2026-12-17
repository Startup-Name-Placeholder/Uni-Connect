import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { AuthFrame, ScreenHeading } from '../components/AuthFrame';
import { Button } from '../components';
import { ConsentCard, InterestPicker } from '../components/ProfileFields';
import { colors, spacing, text } from '../constants/theme';
import { getInterests, saveInterests } from '../services/accountService';

export default function InterestsScreen() {
  const router = useRouter();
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

  return (
    <AuthFrame
      contentStyle={styles.content}
      footer={<Button label="Continue" onPress={handleContinue} />}
      footerGap={36}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
    >
      <ScreenHeading description="Select at least 3." title="Choose interests." />
      {loadError ? (
        <>
          <Text accessibilityRole="alert" style={styles.message}>{loadError}</Text>
          <Button label="Retry" variant="outline" onPress={loadInterests} />
        </>
      ) : interests.length === 0 ? (
        <Text style={text.small}>No interests available.</Text>
      ) : (
        <InterestPicker
          interests={interests}
          onToggle={toggleInterest}
          selected={selected}
        />
      )}
      <ConsentCard
        adult={adultConfirmed}
        missingAdult={attempted && !adultConfirmed}
        missingTerms={attempted && !termsAccepted}
        onToggleAdult={() => setAdultConfirmed((current) => !current)}
        onToggleTerms={() => setTermsAccepted((current) => !current)}
        terms={termsAccepted}
      />
      {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.md, gap: spacing.md },
  message: { ...text.small, color: colors.maroon, textAlign: 'center' },
});
