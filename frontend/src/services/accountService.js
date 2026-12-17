/*
 * UC-13/UC-14 temporary interface for develop before UC-10 and UC-11 land.
 * TODO(UC-13): replace this mock with the shared Supabase profile/auth service.
 * TODO(UC-11): replace photo URL/file handling with UC-11 photo storage.
 */

let mockProfile = {
  name: '',
  photo_url: '',
  major: '',
  year: '',
  points: 0,
  verified: false,
};

export async function getProfile() {
  return { ...mockProfile };
}

export async function saveProfile(profile) {
  if (Object.prototype.hasOwnProperty.call(profile, 'points') ||
      Object.prototype.hasOwnProperty.call(profile, 'verified')) {
    throw new Error('Points and verified status cannot be edited.');
  }

  mockProfile = { ...mockProfile, ...profile };
  return { ...mockProfile };
}
