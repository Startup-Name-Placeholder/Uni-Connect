import { getSupabaseClient } from '../lib/supabase';

const BUCKET_NAME = 'profile-photos';
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const SUPPORTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function uploadProfilePhoto(uri, mimeType, fileSize) {
  if (!SUPPORTED_IMAGE_TYPES.has(mimeType)) {
    throw new Error('Choose a JPEG, PNG, or WebP image.');
  }

  if (typeof fileSize === 'number' && fileSize > MAX_FILE_SIZE_BYTES) {
    throw new Error('Choose an image smaller than 5 MB.');
  }

  const client = getSupabaseClient();
  const { data: userData, error: userError } = await client.auth.getUser();

  if (userError) {
    throw userError;
  }
  if (!userData.user) {
    throw new Error('Sign in before uploading a profile photo.');
  }

  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error('Could not read the selected photo.');
  }
  const imageData = await response.arrayBuffer();

  if (imageData.byteLength > MAX_FILE_SIZE_BYTES) {
    throw new Error('Choose an image smaller than 5 MB.');
  }

  const path = `${userData.user.id}/profile-photo`;
  const { error: uploadError } = await client.storage
    .from(BUCKET_NAME)
    .upload(path, imageData, {
      contentType: mimeType,
      upsert: true,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data: signedUrlData, error: signedUrlError } = await client.storage
    .from(BUCKET_NAME)
    .createSignedUrl(path, 60 * 60);

  if (signedUrlError) {
    throw signedUrlError;
  }

  return {
    path,
    signedUrl: signedUrlData.signedUrl,
  };
}

export async function getProfilePhotoUrl(path) {
  if (!path) {
    return null;
  }

  const { data, error } = await getSupabaseClient()
    .storage
    .from(BUCKET_NAME)
    .createSignedUrl(path, 60 * 60);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}
