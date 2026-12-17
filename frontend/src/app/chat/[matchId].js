import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '../../components';
import { borders, colors, spacing, typography } from '../../constants/theme';
import {
  blockUser,
  fetchMessages,
  markRead,
  reportUser,
  sendMessage,
  subscribeToMessages,
} from '../../services/chatService';

export default function ChatScreen() {
  const { matchId, otherId } = useLocalSearchParams();
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      setMessages(await fetchMessages(matchId));
      await markRead(matchId);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load chat.');
    }
  }

  useEffect(() => {
    fetchMessages(matchId)
      .then(setMessages)
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Could not load chat.'));
    markRead(matchId).catch((readError) => setError(readError instanceof Error ? readError.message : 'Could not mark messages read.'));
    const unsubscribe = subscribeToMessages(matchId, (message) => {
      setMessages((current) => current.some((item) => item.id === message.id)
        ? current
        : [...current, message]);
    });
    return unsubscribe;
  }, [matchId]);

  async function send() {
    try {
      await sendMessage(matchId, body);
      setBody('');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Could not send message.');
    }
  }

  async function block() {
    try { await blockUser(otherId); setError('Chat closed after block.'); }
    catch (blockError) { setError(blockError instanceof Error ? blockError.message : 'Could not block user.'); }
  }

  async function report() {
    try {
      await reportUser(otherId, reportReason);
      setReportReason('');
      setError('Report submitted for review.');
    } catch (reportError) {
      setError(reportError instanceof Error ? reportError.message : 'Could not report user.');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Chat</Text>
      {error ? (
        <View style={styles.error}>
          <Text>{error}</Text>
          <Button label="Retry" variant="outline" onPress={load} />
        </View>
      ) : null}
      {messages.map((message) => (
        <View key={message.id} style={styles.message}>
          <Text>{message.body}</Text>
        </View>
      ))}
      <TextInput
        value={body}
        onChangeText={setBody}
        style={styles.input}
        placeholder="Message"
        accessibilityLabel="Message"
      />
      <Button label="Send" onPress={send} accessibilityLabel="Send message" />
      <Button label="Block" variant="outline" onPress={block} accessibilityLabel="Block user" />
      <TextInput
        value={reportReason}
        onChangeText={setReportReason}
        style={styles.input}
        placeholder="Report reason"
        accessibilityLabel="Report reason"
      />
      <Button label="Report" variant="outline" onPress={report} accessibilityLabel="Report user" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, gap: spacing.sm, backgroundColor: colors.white, paddingHorizontal: spacing.md, paddingVertical: spacing.lg },
  heading: { color: colors.maroon, fontSize: typography.title, fontWeight: '700' },
  message: { alignSelf: 'flex-start', borderWidth: borders.width, borderColor: colors.ink, borderRadius: borders.radius, padding: spacing.sm },
  input: { minHeight: 48, borderWidth: borders.width, borderColor: colors.ink, borderRadius: borders.radius, paddingHorizontal: spacing.sm },
  error: { gap: spacing.sm },
});
