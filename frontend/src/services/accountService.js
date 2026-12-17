import { getSupabaseClient } from '../lib/supabase';

async function getSignedInUserId() {
  const { data, error } = await getSupabaseClient().auth.getUser();

  if (error) {
    throw error;
  }
  if (!data.user) {
    throw new Error('Sign in before managing your account.');
  }

  return data.user.id;
}

export async function getProfile() {
  const userId = await getSignedInUserId();
  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .select('id, university_id, name, photo_url, major, year, points, verified')
    .eq('id', userId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function saveProfile(profile) {
  const userId = await getSignedInUserId();
  if (
    Object.prototype.hasOwnProperty.call(profile, 'points')
    || Object.prototype.hasOwnProperty.call(profile, 'verified')
  ) {
    throw new Error('Points and verified status cannot be edited.');
  }

  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .update({
      name: profile.name,
      photo_url: profile.photo_url || null,
      major: profile.major,
      year: profile.year,
    })
    .eq('id', userId)
    .select('id, university_id, name, photo_url, major, year, points, verified')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getInterests() {
  const { data, error } = await getSupabaseClient()
    .from('interests')
    .select('id, name, colour')
    .order('name');

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function saveInterests(interestIds, adultConfirmed, termsAcceptedAt) {
  if (!Array.isArray(interestIds)) {
    throw new Error('Select at least three interests.');
  }
  const uniqueInterestIds = [...new Set(interestIds)];
  if (uniqueInterestIds.length < 3) {
    throw new Error('Select at least three interests.');
  }
  if (!adultConfirmed) {
    throw new Error('Confirm that you are 18 or older.');
  }
  if (!termsAcceptedAt) {
    throw new Error('Accept the terms to continue.');
  }

  const userId = await getSignedInUserId();
  const client = getSupabaseClient();

  const { error: profileError } = await client
    .from('profiles')
    .update({
      is_adult_confirmed: true,
      terms_accepted_at: termsAcceptedAt,
    })
    .eq('id', userId);

  if (profileError) {
    throw profileError;
  }

  const { error: deleteError } = await client
    .from('profile_interests')
    .delete()
    .eq('profile_id', userId);

  if (deleteError) {
    throw deleteError;
  }

  const { error: insertError } = await client
    .from('profile_interests')
    .insert(
      uniqueInterestIds.map((interestId) => ({
        profile_id: userId,
        interest_id: interestId,
      })),
    );

  if (insertError) {
    throw insertError;
  }
}
