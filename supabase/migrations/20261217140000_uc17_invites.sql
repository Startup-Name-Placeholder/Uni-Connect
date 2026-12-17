drop policy if exists "matches participants create" on public.matches;
drop policy if exists "matches participants update" on public.matches;
drop policy if exists "matches participants close" on public.matches;

create or replace function public.send_quest_invite(target uuid, quest uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sender uuid := auth.uid();
  v_match_id uuid;
  v_sender_university uuid;
  v_target_university uuid;
begin
  if v_sender is null then
    raise exception 'Sign in to send an invite.';
  end if;
  if target = v_sender then
    raise exception 'You cannot invite yourself.';
  end if;

  select university_id into v_sender_university from public.profiles where id = v_sender;
  select university_id into v_target_university from public.profiles where id = target;
  if v_sender_university is null or v_target_university is null
     or v_sender_university <> v_target_university then
    raise exception 'Users must belong to the same university.';
  end if;

  if not exists (
    select 1 from public.quests q
    where q.id = quest and q.university_id = v_sender_university
  ) then
    raise exception 'Quest not found for this university.';
  end if;

  if exists (
    select 1 from public.blocks b
    where (b.blocker_id = v_sender and b.blocked_id = target)
       or (b.blocker_id = target and b.blocked_id = v_sender)
  ) then
    raise exception 'Cannot invite a blocked user.';
  end if;

  if exists (
    select 1 from public.matches m
    where m.status in ('pending', 'accepted')
      and ((m.user_a = v_sender and m.user_b = target)
        or (m.user_a = target and m.user_b = v_sender))
  ) then
    raise exception 'A pending or accepted match already exists.';
  end if;

  if exists (
    select 1 from public.matches m
    where m.status in ('declined', 'closed')
      and m.created_at >= now() - interval '30 days'
      and ((m.user_a = v_sender and m.user_b = target)
        or (m.user_a = target and m.user_b = v_sender))
  ) then
    raise exception 'Cannot invite this user until the 30-day cooldown ends.';
  end if;

  insert into public.matches (user_a, user_b, status)
  values (v_sender, target, 'pending')
  returning id into v_match_id;

  insert into public.quest_sessions (quest_id, match_id, status, expires_at)
  values (quest, v_match_id, 'pending', now() + interval '24 hours');

  return v_match_id;
end;
$$;

revoke all on function public.send_quest_invite(uuid, uuid) from public;
grant execute on function public.send_quest_invite(uuid, uuid) to authenticated;

create or replace function public.respond_to_invite(match_id uuid, accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_match public.matches%rowtype;
  v_session public.quest_sessions%rowtype;
begin
  select * into v_match from public.matches where id = match_id;
  if not found or v_match.user_b <> v_user then
    raise exception 'Only the recipient can respond to this invite.';
  end if;

  select * into v_session
  from public.quest_sessions
  where quest_sessions.match_id = match_id
  order by created_at desc
  limit 1;

  if v_session.expires_at <= now() then
    update public.quest_sessions set status = 'expired' where id = v_session.id;
    update public.matches set status = 'closed' where id = match_id;
    raise exception 'Invite expired';
  end if;

  if accept then
    update public.matches set status = 'accepted' where id = match_id;
    update public.quest_sessions set status = 'active' where id = v_session.id;
  else
    update public.matches set status = 'declined' where id = match_id;
  end if;
end;
$$;

revoke all on function public.respond_to_invite(uuid, boolean) from public;
grant execute on function public.respond_to_invite(uuid, boolean) to authenticated;
