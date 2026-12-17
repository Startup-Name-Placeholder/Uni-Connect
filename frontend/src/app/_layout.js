import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ contentStyle: { backgroundColor: colors.white } }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="profile/setup" options={{ title: 'Profile setup' }} />
        <Stack.Screen name="profile/edit" options={{ title: 'Edit profile' }} />
        <Stack.Screen name="interests" options={{ title: 'Interests' }} />
        <Stack.Screen name="auth/email" options={{ headerShown: false }} />
        <Stack.Screen name="auth/code" options={{ headerShown: false }} />
        <Stack.Screen name="match" options={{ headerShown: false }} />
        <Stack.Screen name="filter" options={{ headerShown: false }} />
        <Stack.Screen name="invite-send" options={{ title: 'Send invite' }} />
        <Stack.Screen name="invite" options={{ title: 'Invites' }} />
        <Stack.Screen name="chats" options={{ title: 'Chats' }} />
        <Stack.Screen name="chat/[matchId]" options={{ title: 'Chat' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
