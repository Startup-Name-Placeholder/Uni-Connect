create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b)
       or (blocker_id = b and blocked_id = a)
  );
$$;

revoke all on function public.is_blocked_between(uuid, uuid) from public;
grant execute on function public.is_blocked_between(uuid, uuid) to authenticated;

create or replace function public.block_user(blocked uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_blocker uuid := auth.uid();
begin
  if v_blocker is null then
    raise exception 'Sign in to block a user.';
  end if;
  if blocked = v_blocker then
    raise exception 'You cannot block yourself.';
  end if;

  insert into public.blocks (blocker_id, blocked_id)
  values (v_blocker, blocked)
  on conflict do nothing;

  update public.matches
  set status = 'closed'
  where status <> 'closed'
    and ((user_a = v_blocker and user_b = blocked)
      or (user_a = blocked and user_b = v_blocker));

  update public.quest_sessions
  set status = 'cancelled'
  where status not in ('completed', 'cancelled')
    and match_id in (
      select id from public.matches
      where (user_a = v_blocker and user_b = blocked)
         or (user_a = blocked and user_b = v_blocker)
    );
end;
$$;

revoke all on function public.block_user(uuid) from public;
grant execute on function public.block_user(uuid) to authenticated;

drop policy if exists "messages participants send" on public.messages;

create policy "messages participants send"
on public.messages for insert
to authenticated
with check (
  sender_id = auth.uid()
  and public.is_match_participant(match_id)
  and exists (
    select 1
    from public.matches m
    where m.id = match_id
      and m.status = 'accepted'
      and (
        (m.user_a = auth.uid() and not public.is_blocked_between(m.user_a, m.user_b))
        or (m.user_b = auth.uid() and not public.is_blocked_between(m.user_a, m.user_b))
      )
  )
);
