import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { borders, colors, spacing, typography } from '../constants/theme';
import { Button, InterestChip } from './index';

export function MatchCard({ profile, onClose, onFilter, onStart }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.photoArea}>
        {profile.photoUrl && !imageFailed ? (
          <Image
            alt={`${profile.name}'s profile photo`}
            onError={() => setImageFailed(true)}
            resizeMode="cover"
            source={{ uri: profile.photoUrl }}
            style={styles.photo}
          />
        ) : (
          <View
            accessible
            accessibilityLabel="Profile photo placeholder"
            style={styles.photoPlaceholder}
          >
            <View style={styles.orbitOuter}>
              <View style={styles.orbitInner}>
                <View style={styles.avatarHead} />
                <View style={styles.avatarShoulders} />
              </View>
            </View>
          </View>
        )}

        <Button
          label="Filters"
          onPress={onFilter}
          style={styles.filterButton}
          textStyle={styles.filterLabel}
          variant="secondary"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close match"
          hitSlop={8}
          onPress={onClose}
          style={styles.closeButton}
        >
          <Text style={styles.closeLabel}>X</Text>
        </Pressable>
      </View>

      <View style={styles.details}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{profile.name}</Text>
          {profile.verified ? (
            <View
              accessible
              accessibilityLabel="Verified student"
              style={styles.verifiedBadge}
            >
              <Text style={styles.verifiedCheck}>✓</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.subtitle}>{profile.major}</Text>

        <Text style={styles.sectionLabel}>SHARED INTERESTS</Text>
        <View style={styles.interests}>
          {profile.sharedInterests.map((interest) => (
            <InterestChip
              color={interest.color}
              key={interest.id}
              label={interest.name}
            />
          ))}
        </View>

        <Button label="Start" onPress={onStart} style={styles.startButton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    paddingBottom: spacing.sm,
  },
  photoArea: {
    height: 370,
    overflow: 'hidden',
    backgroundColor: '#F6DCE1',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6DCE1',
  },
  orbitOuter: {
    width: 292,
    height: 292,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8B8C2',
    borderRadius: 146,
  },
  orbitInner: {
    width: 232,
    height: 232,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8B8C2',
    borderRadius: 116,
  },
  avatarHead: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: colors.maroon,
  },
  avatarShoulders: {
    width: 148,
    height: 92,
    marginTop: spacing.sm,
    borderTopLeftRadius: 74,
    borderTopRightRadius: 74,
    backgroundColor: colors.maroon,
  },
  filterButton: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    minHeight: 40,
    borderWidth: 0,
    backgroundColor: colors.white,
  },
  filterLabel: {
    color: colors.maroon,
    fontSize: typography.caption,
  },
  closeButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borders.pill,
    backgroundColor: colors.white,
    shadowColor: colors.maroon,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
  closeLabel: {
    color: colors.maroon,
    fontSize: typography.body,
    fontWeight: '700',
  },
  details: {
    position: 'relative',
    marginHorizontal: spacing.md,
    marginTop: -spacing.lg,
    padding: spacing.md,
    borderRadius: 18,
    backgroundColor: colors.white,
    shadowColor: colors.maroon,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  name: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '800',
  },
  verifiedBadge: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: colors.interests.blue,
  },
  verifiedCheck: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: spacing.xs,
    color: colors.muted,
    fontSize: typography.body,
  },
  sectionLabel: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    color: colors.maroon,
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  interests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  startButton: {
    width: '100%',
    marginTop: spacing.md,
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.maroon,
  },
});
