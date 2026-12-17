import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components';
import { borders, colors, spacing, typography } from '../constants/theme';
import { listPendingInvites, respondToInvite } from '../services/inviteService';

export default function InviteScreen() {
  const [invites, setInvites] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try { setInvites(await listPendingInvites()); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Could not load invites.'); }
  }
  useEffect(() => {
    listPendingInvites()
      .then(setInvites)
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Could not load invites.'));
  }, []);

  async function respond(invite, accept) {
    try {
      await respondToInvite(invite.id, accept);
      await load();
    } catch (respondError) {
      setError(respondError instanceof Error ? respondError.message : 'Could not respond.');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Quest invites</Text>
      {error ? (
        <View style={styles.error}>
          <Text>{error}</Text>
          <Button label="Retry" variant="outline" onPress={load} />
        </View>
      ) : null}
      {!error && invites.length === 0 ? <Text>No pending invites.</Text> : null}
      {invites.map((invite) => {
        const expired = !invite.session || new Date(invite.session.expires_at) <= new Date();
        return (
          <View key={invite.id} style={styles.card}>
            <Text style={styles.name}>{invite.sender?.name ?? 'Student'}</Text>
            <Text>{invite.quest?.title ?? 'Quest unavailable'}</Text>
            {expired ? <Text style={styles.expired}>Invite expired</Text> : (
              <View style={styles.actions}>
                <Button label="Accept" onPress={() => respond(invite, true)} accessibilityLabel="Accept invite" />
                <Button label="Decline" variant="outline" onPress={() => respond(invite, false)} accessibilityLabel="Decline invite" />
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, gap: spacing.md, backgroundColor: colors.white, paddingHorizontal: spacing.md, paddingVertical: spacing.lg },
  heading: { color: colors.maroon, fontSize: typography.title, fontWeight: '700' },
  card: { gap: spacing.sm, borderWidth: borders.width, borderColor: colors.ink, borderRadius: borders.radius, padding: spacing.md },
  name: { color: colors.maroon, fontWeight: '700' },
  expired: { color: colors.primary, fontWeight: '700' },
  actions: { gap: spacing.sm },
  error: { gap: spacing.sm },
});
