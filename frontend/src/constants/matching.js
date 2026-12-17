export const previewMatch = {
  id: 'preview-jacob-nile',
  name: 'Jacob Nile',
  photoUrl: '',
  major: 'Computer Science',
  year: 2,
  verified: true,
  sharedInterests: [
    { id: 'gaming', name: 'Gaming', color: 'yellow' },
    { id: 'music', name: 'Music', color: 'green' },
    { id: 'sports', name: 'Football', color: 'orange' },
    { id: 'societies', name: 'Coding', color: 'pink' },
    { id: 'technology', name: 'Art', color: 'blue' },
  ],
};

export function matchesPreviewFilters({ year, major, interests }) {
  if (year && previewMatch.year !== Number(year)) {
    return false;
  }

  if (
    major &&
    !previewMatch.major.toLowerCase().includes(major.trim().toLowerCase())
  ) {
    return false;
  }

  if (
    interests.length > 0 &&
    !previewMatch.sharedInterests.some((interest) =>
      interests.includes(interest.id),
    )
  ) {
    return false;
  }

  return true;
}
