import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card } from '../components';
import { MatchCard } from '../components/MatchCard';
import { colors, spacing, typography } from '../constants/theme';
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {hasMatch ? (
          <MatchCard
            onClose={() => {
              setDismissed(true);
              setStartMessage('');
            }}
            onFilter={openFilters}
            onStart={() =>
              setStartMessage(
                'Invites will be available when matching is connected.',
              )
            }
            profile={previewMatch}
          />
        ) : (
          <View style={styles.emptyState}>
            <Button
              label="Filters"
              onPress={openFilters}
              style={styles.emptyFilterButton}
              variant="secondary"
            />
            <Card contentStyle={styles.emptyCard} style={styles.emptyCardFrame}>
              <Text style={styles.emptyTitle}>
                {dismissed ? 'No new matches yet' : 'No results'}
              </Text>
              <Text style={styles.emptyDescription}>
                {dismissed
                  ? 'Check back later.'
                  : 'Try widening your filters to find more people.'}
              </Text>
              <Button
                label="Adjust filters"
                onPress={openFilters}
                style={styles.emptyButton}
              />
            </Card>
          </View>
        )}

        {startMessage ? (
          <Text accessibilityRole="status" style={styles.startMessage}>
            {startMessage}
          </Text>
        ) : null}
        <Text style={styles.previewNote}>
          This sample profile previews the card. Real matches will come from
          the matching service.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.softRed,
  },
  container: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingBottom: spacing.md,
    backgroundColor: colors.softRed,
  },
  emptyState: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  emptyFilterButton: {
    alignSelf: 'flex-end',
    minHeight: 44,
    borderWidth: 0,
  },
  emptyCardFrame: {
    borderWidth: 0,
    borderRadius: 20,
    shadowColor: colors.maroon,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  emptyCard: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyDescription: {
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 24,
    textAlign: 'center',
  },
  emptyButton: {
    width: '100%',
    marginTop: spacing.sm,
  },
  startMessage: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    color: colors.muted,
    fontSize: typography.body,
    textAlign: 'center',
  },
  previewNote: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    color: colors.maroon,
    fontSize: typography.caption,
    lineHeight: 18,
    textAlign: 'center',
  },
});
