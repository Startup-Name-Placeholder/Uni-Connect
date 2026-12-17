import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { AuthError, AuthFrame, ScreenHeading } from '../components/AuthFrame';
import { Button, Card } from '../components';
import { InterestPicker, TextField, YearSelector } from '../components/ProfileFields';
import { colors, spacing, text } from '../constants/theme';
import { getInterests } from '../services/accountService';

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

function parseInterests(value) {
  const interests = firstParam(value);
  return interests ? interests.split(',').filter(Boolean) : [];
}

export default function FilterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [year, setYear] = useState(firstParam(params.year) || '');
  const [major, setMajor] = useState(firstParam(params.major) || '');
  const [selectedInterests, setSelectedInterests] = useState(() =>
    parseInterests(params.interests),
  );
  const [interests, setInterests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;

    getInterests()
      .then((availableInterests) => {
        if (active) {
          setInterests(availableInterests);
        }
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Could not load interests. Please retry.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function toggleInterest(id) {
    setSelectedInterests((current) =>
      current.includes(id)
        ? current.filter((interestId) => interestId !== id)
        : [...current, id],
    );
  }

  function applyFilters() {
    const filterParams = {};
    if (year) filterParams.year = year;
    if (major.trim()) filterParams.major = major.trim();
    if (selectedInterests.length) {
      filterParams.interests = selectedInterests.join(',');
    }

    router.replace(
      Object.keys(filterParams).length
        ? { pathname: '/match', params: filterParams }
        : '/match',
    );
  }

  function resetFilters() {
    setYear('');
    setMajor('');
    setSelectedInterests([]);
  }

  return (
    <AuthFrame
      contentStyle={styles.content}
      footer={(
        <>
          <Button label="Apply filters" onPress={applyFilters} />
          <Button label="Reset" onPress={resetFilters} style={styles.reset} variant="outline" />
        </>
      )}
      footerGap={24}
      onBack={() => router.back()}
    >
      <ScreenHeading
        description="Narrow your matches by year, major, and interests."
        step="Find your people"
        title="Filters."
      />

      <Card contentStyle={styles.fields}>
        <TextField
          autoCapitalize="words"
          autoCorrect={false}
          label="Major"
          onChangeText={setMajor}
          placeholder="Any major"
          returnKeyType="done"
          value={major}
        />
        <YearSelector onChange={setYear} value={year} />
      </Card>

      <View style={styles.interests}>
        <Text style={text.fieldLabel}>Interests</Text>
        {isLoading ? (
          <ActivityIndicator color={colors.maroon} />
        ) : interests.length ? (
          <InterestPicker interests={interests} onToggle={toggleInterest} selected={selectedInterests} />
        ) : errorMessage ? null : (
          <Text style={text.small}>No interests are available right now.</Text>
        )}
      </View>

      <AuthError message={errorMessage} />
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.md, gap: spacing.md },
  fields: { gap: spacing.md },
  interests: { gap: 12 },
  reset: { minHeight: 44 },
});
