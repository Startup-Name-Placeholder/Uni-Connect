import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>MATCH PREVIEW</Text>
          <Text accessibilityRole="header" style={styles.title}>
            Find your people.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={openFilters}
          style={styles.filterButton}
        >
          <Text style={styles.filterLabel}>Filters</Text>
        </Pressable>
      </View>

      {hasMatch ? (
        <MatchCard
          onClose={() => {
            setDismissed(true);
            setStartMessage('');
          }}
          onStart={() =>
            setStartMessage(
              'Invites will be available when matching is connected.',
            )
          }
          profile={previewMatch}
        />
      ) : (
        <Card contentStyle={styles.emptyCard}>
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
      )}

      {startMessage ? (
        <Text accessibilityRole="status" style={styles.startMessage}>
          {startMessage}
        </Text>
      ) : null}
      <Text style={styles.previewNote}>
        This sample profile previews the card. Real matches will come from the
        matching service.
      </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  container: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    padding: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  eyebrow: {
    color: colors.maroon,
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    marginTop: spacing.xs,
    color: colors.ink,
    fontSize: 28,
    fontWeight: '800',
  },
  filterButton: {
    minHeight: 44,
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: 22,
  },
  filterLabel: {
    color: colors.ink,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    gap: spacing.sm,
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
    color: colors.muted,
    fontSize: typography.body,
    textAlign: 'center',
  },
  previewNote: {
    color: colors.muted,
    fontSize: typography.caption,
    lineHeight: 18,
    textAlign: 'center',
  },
});
