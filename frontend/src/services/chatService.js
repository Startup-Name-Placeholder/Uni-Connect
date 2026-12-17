import { getSupabaseClient } from '../lib/supabase';

async function currentUserId() {
  const { data, error } = await getSupabaseClient().auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Sign in to use chat.');
  return data.user.id;
}

export async function listConversations() {
  const client = getSupabaseClient();
  const userId = await currentUserId();
  const { data: matches, error } = await client
    .from('matches')
    .select('id,user_a,user_b,status')
    .eq('status', 'accepted')
    .or(`user_a.eq.${userId},user_b.eq.${userId}`);
  if (error) throw error;

  const conversations = [];
  for (const match of matches ?? []) {
    const otherId = match.user_a === userId ? match.user_b : match.user_a;
    const [{ data: profile }, { count, error: unreadError }] = await Promise.all([
      client.from('profiles').select('id,name').eq('id', otherId).single(),
      client.from('messages').select('id', { count: 'exact', head: true })
        .eq('match_id', match.id)
        .neq('sender_id', userId)
        .is('read_at', null),
    ]);
    if (unreadError) throw unreadError;
    conversations.push({ ...match, otherId, profile, unreadCount: count ?? 0 });
  }
  return conversations;
}

export async function fetchMessages(matchId) {
  const { data, error } = await getSupabaseClient()
    .from('messages')
    .select('id,match_id,sender_id,body,sent_at,read_at')
    .eq('match_id', matchId)
    .order('sent_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function sendMessage(matchId, body) {
  if (!body?.trim()) throw new Error('Enter a message.');
  const userId = await currentUserId();
  const { error } = await getSupabaseClient()
    .from('messages')
    .insert({ match_id: matchId, sender_id: userId, body: body.trim() });
  if (error) throw error;
}

export async function markRead(matchId) {
  const { error } = await getSupabaseClient().rpc('mark_messages_read', { match_id: matchId });
  if (error) throw error;
}

export function subscribeToMessages(matchId, onInsert) {
  const client = getSupabaseClient();
  const channel = client
    .channel(`messages:${matchId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `match_id=eq.${matchId}` },
      (payload) => onInsert(payload.new),
    )
    .subscribe();

  return () => client.removeChannel(channel);
}

export async function blockUser(blockedId) {
  const { error } = await getSupabaseClient().rpc('block_user', { blocked: blockedId });
  if (error) throw error;
}

export async function reportUser(reportedId, reason) {
  if (!reason?.trim()) throw new Error('Enter a reason for the report.');
  const userId = await currentUserId();
  const { error } = await getSupabaseClient()
    .from('reports')
    .insert({ reporter_id: userId, reported_id: reportedId, reason: reason.trim() });
  if (error) throw error;
}
