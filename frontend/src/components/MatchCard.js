import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { borders, colors, spacing, typography } from '../constants/theme';
import { Button, Card, InterestChip } from './index';

const yearLabels = {
  1: '1st year',
  2: '2nd year',
  3: '3rd year',
  4: '4th year',
};

export function MatchCard({ profile, onClose, onStart }) {
  const [imageFailed, setImageFailed] = useState(false);
  const yearLabel = yearLabels[profile.year] || `${profile.year} year`;

  return (
    <Card style={styles.card} contentStyle={styles.cardContent}>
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
            <View style={styles.avatarHead} />
            <View style={styles.avatarShoulders} />
          </View>
        )}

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
        <Text style={styles.subtitle}>
          {profile.major} · {yearLabel}
        </Text>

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

        <Text style={styles.questNote}>
          A quest starts after the other student accepts your invite.
        </Text>
        <Button label="Start" onPress={onStart} style={styles.startButton} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  cardContent: {
    padding: 0,
  },
  photoArea: {
    height: 280,
    overflow: 'hidden',
    backgroundColor: colors.softRed,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3D6D9',
  },
  avatarHead: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#C68C96',
  },
  avatarShoulders: {
    width: 180,
    height: 108,
    marginTop: spacing.sm,
    borderTopLeftRadius: 90,
    borderTopRightRadius: 90,
    backgroundColor: '#C68C96',
  },
  closeButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: borders.width,
    borderColor: colors.ink,
    borderRadius: borders.pill,
    backgroundColor: colors.white,
  },
  closeLabel: {
    color: colors.ink,
    fontSize: typography.body,
    fontWeight: '700',
  },
  details: {
    padding: spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  name: {
    color: colors.ink,
    fontSize: 24,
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
    color: colors.muted,
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  interests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  questNote: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    color: colors.muted,
    fontSize: typography.caption,
    lineHeight: 18,
  },
  startButton: {
    width: '100%',
  },
});
