import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing } from '../constants/theme';
import { getProfile, saveProfile } from '../services/accountService';
import { getProfilePhotoUrl, uploadProfilePhoto } from '../services/profilePhoto';

export default function ProfileForm({ onSaved }) {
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
          const photoUrl = await getProfilePhotoUrl(saved.photo_url);
          if (active) setPhotoPreview(photoUrl);
        }
      })
      .catch((error) => {
        if (active) {
          setMessage(error instanceof Error ? error.message : 'Could not load the profile.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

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
    const nextMissing = required.filter((field) => !String(profile[field] || '').trim());
    setMissing(nextMissing);
    if (nextMissing.length) {
      setMessage('Complete the highlighted fields.');
      return;
    }

    try {
      await saveProfile({ ...profile, year: Number(profile.year) });
      setMessage('Profile saved.');
      onSaved?.();
    } catch (error) {
      setMessage(error.message === 'Points and verified status cannot be edited.'
        ? 'Points and verified status are managed by Uni+Connect.'
        : 'Could not save the profile. Please retry.');
    }
  }

  function fieldStyle(field) {
    return [styles.input, missing.includes(field) && styles.inputMissing];
  }

  return (
    <View style={styles.form}>
      <Text style={styles.label}>Profile photo</Text>
      {photoPreview ? (
        <Image
          accessibilityLabel="Profile photo preview"
          source={{ uri: photoPreview }}
          style={styles.photoPreview}
        />
      ) : (
        <View accessibilityLabel="No profile photo selected" style={styles.photoPlaceholder}>
          <Text style={styles.photoPlaceholderText}>No photo selected</Text>
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose profile photo"
        accessibilityState={{ disabled: isPhotoUploading }}
        disabled={isPhotoUploading}
        onPress={handlePickPhoto}
        style={({ pressed }) => [
          styles.photoButton,
          pressed && styles.buttonPressed,
          isPhotoUploading && styles.buttonDisabled,
        ]}
      >
        {isPhotoUploading ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          <Text style={styles.photoButtonText}>
            {profile.photo_url ? 'Change photo' : 'Choose photo'}
          </Text>
        )}
      </Pressable>

      {[
        ['name', 'Name'],
        ['major', 'Major'],
        ['year', 'Year'],
      ].map(([field, label]) => (
        <View key={field}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            value={profile[field]}
            onChangeText={(value) => setProfile((current) => ({ ...current, [field]: value }))}
            style={fieldStyle(field)}
            placeholder={label}
            accessibilityLabel={label}
            keyboardType={field === 'year' ? 'number-pad' : 'default'}
          />
        </View>
      ))}

      {message ? <Text style={styles.message}>{message}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Save profile"
        accessibilityState={{ disabled: isPhotoUploading }}
        disabled={isPhotoUploading}
        onPress={handleSave}
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
          isPhotoUploading && styles.buttonDisabled,
        ]}
      >
        <Text style={styles.buttonText}>Save profile</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.sm },
  label: { marginBottom: 6, color: colors.text, fontWeight: '600' },
  photoPreview: {
    width: 112,
    height: 112,
    alignSelf: 'center',
    borderRadius: 56,
    borderWidth: 2,
    borderColor: colors.text,
  },
  photoPlaceholder: {
    width: 112,
    height: 112,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: 56,
    backgroundColor: '#F3F4F6',
  },
  photoPlaceholderText: {
    paddingHorizontal: spacing.xs,
    color: colors.muted,
    fontSize: 12,
    textAlign: 'center',
  },
  photoButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: 8,
  },
  photoButtonText: { color: colors.text, fontWeight: '600' },
  input: {
    minHeight: 48,
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.background,
  },
  inputMissing: { borderColor: colors.red },
  message: { color: colors.maroon },
  button: {
    minHeight: 56,
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: 28,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: { opacity: 0.8 },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: colors.background, fontWeight: '700', fontSize: 16 },
});
