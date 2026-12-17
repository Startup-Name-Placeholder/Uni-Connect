import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, shadows, spacing, text } from '../constants/theme';
import { Button } from './Button';
import { CloseIcon, PortraitArt, SparkleIcon, VerifiedIcon } from './icons';
import { InterestChip } from './InterestChip';

export function MatchCard({ profile, message, onClose, onFilter, onStart }) {
  const [imageFailed, setImageFailed] = useState(false);
  const insets = useSafeAreaInsets();
  const showPhoto = profile.photoUrl && !imageFailed;

  return (
    <View style={styles.screen}>
      <View style={styles.photoArea}>
        {showPhoto ? (
          <Image
            alt={`${profile.name}'s profile photo`}
            onError={() => setImageFailed(true)}
            resizeMode="cover"
            source={{ uri: profile.photoUrl }}
            style={styles.fill}
          />
        ) : (
          <View accessible accessibilityLabel="Profile photo placeholder" style={styles.fill}>
            <LinearGradient colors={['#F8E7E9', '#C8919F']} style={StyleSheet.absoluteFill} />
            <View style={StyleSheet.absoluteFill}>
              <PortraitArt />
            </View>
            <View style={[styles.frost, styles.photoLabel]}>
              <Text style={styles.frostText}>PROFILE PHOTO</Text>
            </View>
          </View>
        )}
      </View>

      <View style={[styles.controls, { top: insets.top + 4 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close match"
          onPress={onClose}
          style={[styles.frost, styles.close]}
        >
          <CloseIcon />
        </Pressable>
        {/* The match label doubles as the way into filters. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Filter matches"
          hitSlop={8}
          onPress={onFilter}
          style={[styles.frost, styles.context]}
        >
          <SparkleIcon />
          <Text style={styles.frostText}>CAMPUS MATCH</Text>
        </Pressable>
      </View>

      <View style={[styles.sheet, { paddingBottom: Math.max(44, insets.bottom + 12) }]}>
        <View style={styles.handle} />
        <View style={styles.details}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{profile.name}</Text>
            {profile.verified ? (
              <View accessible accessibilityLabel="Verified student">
                <VerifiedIcon />
              </View>
            ) : null}
          </View>
          <View style={styles.shared}>
            <Text style={text.section}>Shared interests</Text>
            <View style={styles.interests}>
              {profile.sharedInterests.map((interest) => (
                <InterestChip color={interest.color} key={interest.id} label={interest.name} />
              ))}
            </View>
          </View>
          {message ? <Text accessibilityRole="status" style={styles.message}>{message}</Text> : null}
        </View>
        <Button label="Start" onPress={onStart} textStyle={styles.startLabel} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: colors.canvas },
  // The photo runs 48px underneath the sheet.
  photoArea: { flex: 1, minHeight: 240, marginBottom: -48, overflow: 'hidden' },
  fill: { flex: 1, width: '100%', height: '100%' },
  frost: { alignItems: 'center', justifyContent: 'center', borderRadius: 999, backgroundColor: 'rgba(255, 255, 255, 0.3)' },
  frostText: { ...text.eyebrow, color: colors.maroon },
  photoLabel: { position: 'absolute', bottom: 76, alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 6 },
  controls: {
    position: 'absolute',
    left: spacing.gutter,
    right: spacing.gutter,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  close: { width: 48, height: 48 },
  context: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingVertical: 8 },
  sheet: {
    minHeight: 364,
    gap: 12,
    paddingTop: 12,
    paddingHorizontal: spacing.gutter,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.white,
    boxShadow: shadows.sheet,
  },
  handle: { width: 32, height: 4, alignSelf: 'center', borderRadius: 2, backgroundColor: colors.line },
  details: { flex: 1, gap: 12 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flexShrink: 1, fontFamily: fonts.extraBold, fontSize: 36, lineHeight: 44, letterSpacing: -1.4, color: colors.ink },
  shared: { gap: spacing.sm },
  interests: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  message: { ...text.small, textAlign: 'center' },
  startLabel: { fontSize: 15, lineHeight: 20 },
});
