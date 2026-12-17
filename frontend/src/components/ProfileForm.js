import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, gradients, spacing, text } from '../constants/theme';
import { getInterests, getProfile, saveInterests, saveProfile } from '../services/accountService';
import { getProfilePhotoUrl, uploadProfilePhoto } from '../services/profilePhoto';
import { AuthFrame, ScreenHeading } from './AuthFrame';
import { Button } from './Button';
import { Card } from './Card';
import { AvatarIcon, PlusIcon } from './icons';
import { ConsentCard, InterestPicker, TextField, YearSelector } from './ProfileFields';

export default function ProfileForm({ step, title, onBack, withSetup = false }) {
  const [profile, setProfile] = useState({
    photo_url: '',
    name: '',
    major: '',
    year: '',
  });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isPhotoUploading, setIsPhotoUploading] = useState(false);
  const [missing, setMissing] = useState([]);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');
  const [interests, setInterests] = useState([]);
  const [selected, setSelected] = useState([]);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  async function loadProfile() {
    setLoadError('');
    setMessage('');
    try {
      const saved = await getProfile();
      setProfile({
        photo_url: saved.photo_url || '',
        name: saved.name || '',
        major: saved.major || '',
        year: saved.year ? String(saved.year) : '',
      });
      if (saved.photo_url) {
        setPhotoPreview(await getProfilePhotoUrl(saved.photo_url));
      } else {
        setPhotoPreview(null);
      }
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load the profile.');
    }
  }

  useEffect(() => {
    let active = true;
    getProfile()
      .then(async (saved) => {
        if (!active) return;
        setProfile({
          photo_url: saved.photo_url || '',
          name: saved.name || '',
          major: saved.major || '',
          year: saved.year ? String(saved.year) : '',
        });
        if (saved.photo_url) {
          setPhotoPreview(await getProfilePhotoUrl(saved.photo_url));
        } else {
          setPhotoPreview(null);
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : 'Could not load the profile.');
        }
      });

    if (withSetup) {
      getInterests()
        .then((available) => {
          if (active) setInterests(available);
        })
        .catch((error) => {
          if (active) {
            setMessage(error instanceof Error ? error.message : 'Interests are unavailable.');
          }
        });
    }

    return () => {
      active = false;
    };
  }, [withSetup]);

  function toggleInterest(id) {
    setSelected((current) => (
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    ));
  }

  async function handlePickPhoto() {
    setMessage('');
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setMessage('Allow photo library access to choose a profile photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) return;

      const asset = result.assets[0];
      if (!asset?.mimeType) {
        setMessage('Could not identify that image format. Choose a JPEG, PNG, or WebP image.');
        return;
      }

      setIsPhotoUploading(true);
      const uploadedPhoto = await uploadProfilePhoto(
        asset.uri,
        asset.mimeType,
        asset.fileSize,
      );
      setProfile((current) => ({ ...current, photo_url: uploadedPhoto.path }));
      setPhotoPreview(uploadedPhoto.signedUrl);
      setMessage('Profile photo uploaded.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not upload the profile photo.');
    } finally {
      setIsPhotoUploading(false);
    }
  }

  async function handleSave() {
    if (isPhotoUploading) return;

    const required = ['name', 'major', 'year'];
    const nextMissing = required.filter((field) => {
      if (!String(profile[field] || '').trim()) return true;
      if (field === 'year') {
        return !/^\d+$/.test(profile.year)
          || Number(profile.year) < 1
          || Number(profile.year) > 6;
      }
      return false;
    });
    if (withSetup) {
      if (!adultConfirmed) nextMissing.push('adult');
      if (!termsAccepted) nextMissing.push('terms');
    }
    setMissing(nextMissing);
    if (nextMissing.length) {
      setMessage('Complete the highlighted fields with a whole-number year from 1 to 6.');
      return;
    }
    if (withSetup && (selected.length < 3 || !adultConfirmed || !termsAccepted)) {
      setMessage('Select at least 3 interests, confirm 18+, and accept the terms.');
      return;
    }

    try {
      await saveProfile({ ...profile, year: Number(profile.year) });
      if (withSetup) {
        await saveInterests(selected, adultConfirmed, new Date().toISOString());
      }
      setMessage('Profile saved.');
    } catch (error) {
      setMessage(error.message === 'Points and verified status cannot be edited.'
        ? 'Points and verified status are managed by Uni+Connect.'
        : 'Could not save the profile. Please retry.');
    }
  }

  function update(field, value) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  return (
    <AuthFrame
      contentStyle={styles.content}
      footer={(
        <Button
          accessibilityLabel={withSetup ? 'Continue' : 'Save profile'}
          disabled={isPhotoUploading}
          label={withSetup ? 'Continue' : 'Save profile'}
          onPress={handleSave}
        />
      )}
      footerGap={36}
      onBack={onBack}
    >
      <ScreenHeading step={step} title={title} />

      {loadError ? (
        <>
          <Text accessibilityRole="alert" style={styles.message}>{loadError}</Text>
          <Button label="Retry" variant="outline" onPress={loadProfile} />
        </>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose profile photo"
        disabled={isPhotoUploading}
        onPress={handlePickPhoto}
        style={styles.photo}
      >
        <View>
          <View style={[styles.circle, photoPreview && styles.circleFilled]}>
            {photoPreview ? (
              <Image
                accessibilityLabel="Profile photo preview"
                source={{ uri: photoPreview }}
                style={styles.preview}
              />
            ) : (
              <AvatarIcon />
            )}
          </View>
          <View style={styles.badge}>
            <LinearGradient {...gradients.primary} style={StyleSheet.absoluteFill} />
            <View>
              {isPhotoUploading ? <ActivityIndicator color={colors.white} size="small" /> : <PlusIcon />}
            </View>
          </View>
        </View>
        <Text style={styles.photoLabel}>{profile.photo_url ? 'Change photo' : 'Add photo'}</Text>
      </Pressable>

      <Card contentStyle={styles.fields}>
        <TextField
          label="Full name"
          missing={missing.includes('name')}
          onChangeText={(value) => update('name', value)}
          placeholder="Your name"
          value={profile.name}
        />
        <TextField
          label="Major"
          missing={missing.includes('major')}
          onChangeText={(value) => update('major', value)}
          placeholder="Your major"
          value={profile.major}
        />
        <YearSelector
          missing={missing.includes('year')}
          onChange={(value) => update('year', value)}
          value={profile.year}
        />
      </Card>

      {withSetup ? (
        <>
          <View style={styles.interests}>
            <Text style={text.fieldLabel}>Interests</Text>
            <InterestPicker interests={interests} onToggle={toggleInterest} selected={selected} />
          </View>
          <ConsentCard
            adult={adultConfirmed}
            missingAdult={missing.includes('adult')}
            missingTerms={missing.includes('terms')}
            onToggleAdult={() => setAdultConfirmed((current) => !current)}
            onToggleTerms={() => setTermsAccepted((current) => !current)}
            terms={termsAccepted}
          />
        </>
      ) : null}

      {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.md, gap: spacing.md },
  photo: { alignSelf: 'center', alignItems: 'center', gap: spacing.sm },
  circle: {
    width: 72,
    height: 72,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.dashed,
    borderRadius: 36,
    backgroundColor: colors.softRed,
  },
  circleFilled: { borderStyle: 'solid' },
  preview: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 28,
    height: 28,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.canvas,
    borderRadius: 14,
  },
  photoLabel: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 20, color: colors.maroon },
  fields: { gap: spacing.md },
  interests: { gap: 12 },
  message: { ...text.small, color: colors.maroon, textAlign: 'center' },
});
