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

let mockInterests = [];
let mockAdultConfirmed = false;
let mockTermsAcceptedAt = null;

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

export async function getInterests() {
  return [
    { id: 'sports', name: 'Sports', colour: '#FACC15' },
    { id: 'music', name: 'Music', colour: '#22C55E' },
    { id: 'gaming', name: 'Gaming', colour: '#FB923C' },
    { id: 'societies', name: 'Societies', colour: '#F472B6' },
    { id: 'technology', name: 'Technology', colour: '#60A5FA' },
  ];
}

export async function saveInterests(interestIds, adultConfirmed, termsAcceptedAt) {
  if (interestIds.length < 3) {
    throw new Error('Select at least three interests.');
  }
  if (!adultConfirmed) {
    throw new Error('Confirm that you are 18 or older.');
  }
  if (!termsAcceptedAt) {
    throw new Error('Accept the terms to continue.');
  }

  mockInterests = [...interestIds];
  mockAdultConfirmed = adultConfirmed;
  mockTermsAcceptedAt = termsAcceptedAt;
  return {
    interestIds: [...mockInterests],
    adultConfirmed: mockAdultConfirmed,
    termsAcceptedAt: mockTermsAcceptedAt,
  };
}
