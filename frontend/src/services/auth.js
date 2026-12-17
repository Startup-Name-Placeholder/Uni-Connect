import { getSupabaseClient } from '../lib/supabase';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_PATTERN = /^\d{6}$/;

export function normalizeEmail(email) {
  const normalizedEmail = email.trim().toLowerCase();

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    throw new Error('Enter a valid university email address.');
  }

  return normalizedEmail;
}

export async function requestEmailCode(email, mode) {
  if (mode !== 'signup' && mode !== 'login') {
    throw new Error('Choose sign up or log in before requesting a code.');
  }

  const normalizedEmail = normalizeEmail(email);
  const client = getSupabaseClient();
  const { data: isSupported, error: validationError } = await client.rpc(
    'is_supported_university_email',
    { email_to_check: normalizedEmail },
  );

  if (validationError) {
    if (
      validationError.message === 'Failed to fetch' ||
      validationError.message?.toLowerCase().includes('network')
    ) {
      throw new Error(
        'Could not connect to Supabase. Start Supabase locally or configure the staging URL and anon key in frontend/.env.',
      );
    }

    throw new Error(`Could not validate your university email: ${validationError.message}`);
  }

  if (isSupported !== true) {
    throw new Error('Use an email address from a supported university.');
  }

  const { error } = await client.auth.signInWithOtp({
    email: normalizedEmail,
    options: { shouldCreateUser: mode === 'signup' },
  });

  if (error) {
    throw error;
  }

  return normalizedEmail;
}

export async function verifyEmailCode(email, code) {
  const normalizedEmail = normalizeEmail(email);

  if (!CODE_PATTERN.test(code.trim())) {
    throw new Error('Enter the 6-digit code from your email.');
  }

  const { error } = await getSupabaseClient().auth.verifyOtp({
    email: normalizedEmail,
    token: code.trim(),
    type: 'email',
  });

  if (error) {
    throw error;
  }
}
