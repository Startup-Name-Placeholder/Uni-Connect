import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '../components';
import { borders, colors, spacing, typography } from '../constants/theme';
import { listQuests, sendInvite } from '../services/inviteService';

export default function SendInviteScreen() {
  const [quests, setQuests] = useState([]);
  const [targetId, setTargetId] = useState('');
  const [selectedQuest, setSelectedQuest] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    setError('');
    try { setQuests(await listQuests()); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Could not load quests.'); }
  }

  useEffect(() => {
    listQuests()
      .then(setQuests)
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Could not load quests.'));
  }, []);

  async function handleSend() {
    setMessage('');
    setError('');
    if (!targetId.trim() || !selectedQuest) {
      setError('Enter a target profile ID and choose a quest.');
      return;
    }
    try {
      await sendInvite(targetId.trim(), selectedQuest);
      setMessage('Invite sent.');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Could not send invite.');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Send quest invite</Text>
      <Text>UC-16 matching is not on develop. Enter a target profile UUID.</Text>
      <TextInput
        value={targetId}
        onChangeText={setTargetId}
        style={styles.input}
        placeholder="Target profile UUID"
        accessibilityLabel="Target profile UUID"
        autoCapitalize="none"
      />
      {error ? (
        <View style={styles.error}>
          <Text>{error}</Text>
          <Button label="Retry" variant="outline" onPress={load} />
        </View>
      ) : null}
      {quests.map((quest) => (
        <Button
          key={quest.id}
          label={`${quest.title} (${quest.points})`}
          variant={selectedQuest === quest.id ? 'primary' : 'outline'}
          onPress={() => setSelectedQuest(quest.id)}
          accessibilityLabel={`Choose ${quest.title}`}
        />
      ))}
      {message ? <Text>{message}</Text> : null}
      <Button label="Send invite" onPress={handleSend} accessibilityLabel="Send invite" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, gap: spacing.md, backgroundColor: colors.white, paddingHorizontal: spacing.md, paddingVertical: spacing.lg },
  heading: { color: colors.maroon, fontSize: typography.title, fontWeight: '700' },
  input: { minHeight: 48, borderWidth: 2, borderColor: colors.ink, borderRadius: borders.radius, paddingHorizontal: spacing.sm },
  error: { gap: spacing.sm },
});
