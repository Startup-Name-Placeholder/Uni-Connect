import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthError } from '../components/AuthFrame';
import { Button, Card } from '../components';
import { colors, spacing, typography } from '../constants/theme';
import { getInterests } from '../services/accountService';

const years = [
  { value: '1', label: '1st' },
  { value: '2', label: '2nd' },
  { value: '3', label: '3rd' },
  { value: '4', label: '4th' },
];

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
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back to matches"
        onPress={() => router.back()}
        style={styles.back}
      >
        <Text style={styles.backText}>Back to matches</Text>
      </Pressable>

      <View style={styles.heading}>
        <Text style={styles.eyebrow}>FIND YOUR PEOPLE</Text>
        <Text accessibilityRole="header" style={styles.title}>
          Filters
        </Text>
        <Text style={styles.description}>
          Narrow your matches by year, major, and interests.
        </Text>
      </View>

      <Card contentStyle={styles.section} style={styles.filterCard}>
        <Text style={styles.sectionTitle}>YEAR</Text>
        <View style={styles.yearOptions}>
          {years.map((option) => {
            const selected = year === option.value;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                key={option.value}
                onPress={() => setYear(selected ? '' : option.value)}
                style={[styles.yearOption, selected && styles.optionSelected]}
              >
                <Text
                  style={[
                    styles.yearLabel,
                    selected && styles.selectedLabel,
                  ]}
                >
                  {option.label} year
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card contentStyle={styles.section} style={styles.filterCard}>
        <Text style={styles.sectionTitle}>MAJOR</Text>
        <TextInput
          accessibilityLabel="Filter by major"
          autoCapitalize="words"
          autoCorrect={false}
          onChangeText={setMajor}
          placeholder="Any major"
          placeholderTextColor={colors.muted}
          returnKeyType="done"
          style={styles.majorInput}
          value={major}
        />
      </Card>

      <Card contentStyle={styles.section} style={styles.filterCard}>
        <Text style={styles.sectionTitle}>INTERESTS</Text>
        {isLoading ? (
          <ActivityIndicator color={colors.maroon} />
        ) : interests.length ? (
          <View style={styles.interestOptions}>
            {interests.map((interest) => {
              const selected = selectedInterests.includes(interest.id);
              return (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel={interest.name}
                  accessibilityState={{ checked: selected }}
                  key={interest.id}
                  onPress={() => toggleInterest(interest.id)}
                  style={[
                    styles.interestOption,
                    selected && styles.optionSelected,
                  ]}
                >
                  <View
                    style={[
                      styles.interestDot,
                      { backgroundColor: interest.colour },
                    ]}
                  />
                  <Text
                    style={[
                      styles.interestLabel,
                      selected && styles.selectedLabel,
                    ]}
                  >
                    {interest.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : errorMessage ? null : (
          <Text style={styles.emptyInterests}>
            No interests are available right now.
          </Text>
        )}
      </Card>

      <AuthError message={errorMessage} />

      <View style={styles.actions}>
        <Button label="Apply filters" onPress={applyFilters} />
        <Button
          label="Reset"
          onPress={resetFilters}
          style={styles.resetButton}
          textStyle={styles.resetLabel}
          variant="outline"
        />
      </View>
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
    padding: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.softRed,
  },
  back: {
    minHeight: 44,
    minWidth: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  backText: {
    color: colors.maroon,
    fontSize: typography.body,
    fontWeight: '600',
  },
  heading: {
    gap: spacing.xs,
  },
  eyebrow: {
    color: colors.maroon,
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: colors.ink,
    fontSize: typography.title,
    fontWeight: '800',
  },
  description: {
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 24,
  },
  section: {
    gap: spacing.sm,
  },
  filterCard: {
    borderWidth: 0,
    borderRadius: 18,
    shadowColor: colors.maroon,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  yearOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  yearOption: {
    minHeight: 44,
    minWidth: 64,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: '#E8C9D0',
    borderRadius: 18,
    backgroundColor: '#FFF8F9',
  },
  optionSelected: {
    borderColor: colors.maroon,
    backgroundColor: colors.maroon,
  },
  yearLabel: {
    color: colors.ink,
    fontSize: typography.body,
  },
  selectedLabel: {
    color: colors.white,
    fontWeight: '700',
  },
  majorInput: {
    minHeight: 48,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: '#E8C9D0',
    borderRadius: 14,
    color: colors.ink,
    fontSize: typography.body,
  },
  interestOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  interestOption: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: '#E8C9D0',
    borderRadius: 18,
    backgroundColor: '#FFF8F9',
  },
  interestDot: {
    width: 8,
    height: 8,
    marginRight: spacing.xs,
    borderRadius: 4,
  },
  interestLabel: {
    color: colors.ink,
    fontSize: typography.body,
  },
  emptyInterests: {
    color: colors.muted,
    fontSize: typography.body,
  },
  actions: {
    gap: spacing.sm,
  },
  resetButton: {
    minHeight: 44,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  resetLabel: {
    color: colors.maroon,
  },
});
