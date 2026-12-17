import { getSupabaseClient } from '../lib/supabase';

export async function listQuests() {
  const { data, error } = await getSupabaseClient()
    .from('quests_public')
    .select('id,title,instructions,points')
    .order('title');
  if (error) throw error;
  return data ?? [];
}

export async function sendInvite(targetId, questId) {
  const { data, error } = await getSupabaseClient().rpc('send_quest_invite', {
    target: targetId,
    quest: questId,
  });
  if (error) throw error;
  return data;
}

export async function respondToInvite(matchId, accept) {
  const { error } = await getSupabaseClient().rpc('respond_to_invite', {
    match_id: matchId,
    accept,
  });
  if (error) throw error;
}

export async function listPendingInvites() {
  const client = getSupabaseClient();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  const userId = userData.user?.id;
  if (!userId) throw new Error('Sign in to view invites.');

  const { data, error } = await client
    .from('matches')
    .select('id,user_a,user_b,status,created_at')
    .eq('user_b', userId)
    .eq('status', 'pending');
  if (error) throw error;

  const matchIds = data?.map((match) => match.id) ?? [];
  if (!matchIds.length) return [];

  const { data: sessions, error: sessionError } = await client
    .from('quest_sessions')
    .select('match_id,quest_id,status,expires_at')
    .in('match_id', matchIds);
  if (sessionError) throw sessionError;

  const questIds = [...new Set(sessions?.map((session) => session.quest_id) ?? [])];
  const { data: quests, error: questError } = await client
    .from('quests_public')
    .select('id,title,instructions,points')
    .in('id', questIds);
  if (questError) throw questError;

  const senderIds = data.map((match) => match.user_a);
  const { data: senders, error: senderError } = await client
    .from('profiles')
    .select('id,name')
    .in('id', senderIds);
  if (senderError) throw senderError;

  return data.map((match) => ({
    ...match,
    session: sessions?.find((session) => session.match_id === match.id) ?? null,
    quest: quests?.find((quest) => quest.id === sessions?.find((session) => session.match_id === match.id)?.quest_id) ?? null,
    sender: senders?.find((sender) => sender.id === match.user_a) ?? null,
  }));
}
