import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack>
        <Stack.Screen name="index" options={{ title: 'Uni-Connect' }} />
        <Stack.Screen name="profile/setup" options={{ title: 'Profile setup' }} />
        <Stack.Screen name="profile/edit" options={{ title: 'Edit profile' }} />
        <Stack.Screen name="interests" options={{ title: 'Interests' }} />
        <Stack.Screen name="auth/email" options={{ title: 'Email sign in' }} />
        <Stack.Screen name="auth/code" options={{ title: 'Verify email' }} />
      </Stack>
    </>
  );
}
