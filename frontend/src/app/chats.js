import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components';
import { colors, spacing, typography } from '../constants/theme';
import { listConversations } from '../services/chatService';

export default function ChatsScreen() {
  const [conversations, setConversations] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try { setConversations(await listConversations()); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Could not load chats.'); }
  }
  useEffect(() => {
    listConversations()
      .then(setConversations)
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Could not load chats.'));
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Chats</Text>
      {error ? (
        <View style={styles.error}>
          <Text>{error}</Text>
          <Button label="Retry" variant="outline" onPress={load} />
        </View>
      ) : null}
      {!error && conversations.length === 0 ? <Text>Match with someone to start chatting</Text> : null}
      {conversations.map((conversation) => (
        <Button
          key={conversation.id}
          label={`${conversation.profile?.name ?? 'Student'}${conversation.unreadCount ? ` (${conversation.unreadCount} unread)` : ''}`}
          variant="outline"
          onPress={() => router.push({ pathname: '/chat/[matchId]', params: { matchId: conversation.id, otherId: conversation.otherId } })}
          accessibilityLabel={`Open chat with ${conversation.profile?.name ?? 'student'}`}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, gap: spacing.md, backgroundColor: colors.white, paddingHorizontal: spacing.md, paddingVertical: spacing.lg },
  heading: { color: colors.maroon, fontSize: typography.title, fontWeight: '700' },
  error: { gap: spacing.sm },
});
