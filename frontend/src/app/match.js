import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { AuthFrame } from '../components/AuthFrame';
import { Button, Card } from '../components';
import { MatchCard } from '../components/MatchCard';
import { spacing, text } from '../constants/theme';
import { matchesPreviewFilters, previewMatch } from '../constants/matching';

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

function parseInterests(value) {
  return firstParam(value)
    ? firstParam(value).split(',').filter(Boolean)
    : [];
}

export default function MatchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [dismissed, setDismissed] = useState(false);
  const [startMessage, setStartMessage] = useState('');
  const filters = {
    year: firstParam(params.year) || '',
    major: firstParam(params.major) || '',
    interests: parseInterests(params.interests),
  };
  const hasMatch = !dismissed && matchesPreviewFilters(filters);

  function openFilters() {
    const filterParams = {};
    if (filters.year) filterParams.year = filters.year;
    if (filters.major) filterParams.major = filters.major;
    if (filters.interests.length) {
      filterParams.interests = filters.interests.join(',');
    }

    router.push(
      Object.keys(filterParams).length
        ? { pathname: '/filter', params: filterParams }
        : '/filter',
    );
  }

  if (hasMatch) {
    return (
      <MatchCard
        message={startMessage}
        onClose={() => {
          setDismissed(true);
          setStartMessage('');
        }}
        onFilter={openFilters}
        onStart={() => setStartMessage('Invites will be available when matching is connected.')}
        profile={previewMatch}
      />
    );
  }

  return (
    <AuthFrame
      contentStyle={styles.empty}
      footer={<Button label="Adjust filters" onPress={openFilters} />}
    >
      <Card contentStyle={styles.emptyCard}>
        <Text style={styles.emptyTitle}>{dismissed ? 'No new matches yet' : 'No results'}</Text>
        <Text style={styles.emptyDescription}>
          {dismissed ? 'Check back later.' : 'Try widening your filters to find more people.'}
        </Text>
      </Card>
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  empty: { justifyContent: 'center' },
  emptyCard: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  emptyTitle: { ...text.section, textAlign: 'center' },
  emptyDescription: { ...text.small, textAlign: 'center' },
});
