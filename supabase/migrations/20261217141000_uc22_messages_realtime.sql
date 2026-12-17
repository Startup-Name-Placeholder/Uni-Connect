alter publication supabase_realtime add table public.messages;

drop policy if exists "messages participants update" on public.messages;

create policy "messages recipients mark read"
on public.messages for update
to authenticated
using (
  public.is_match_participant(match_id)
  and sender_id <> auth.uid()
)
with check (
  public.is_match_participant(match_id)
  and sender_id <> auth.uid()
);

create or replace function public.mark_messages_read(match_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null or not exists (
    select 1 from public.matches m
    where m.id = mark_messages_read.match_id
      and m.status = 'accepted'
      and (m.user_a = v_user or m.user_b = v_user)
  ) then
    raise exception 'Only participants in an accepted match can mark messages read.';
  end if;

  update public.messages
  set read_at = coalesce(read_at, now())
  where messages.match_id = mark_messages_read.match_id
    and messages.sender_id <> v_user
    and messages.read_at is null;
end;
$$;

revoke all on function public.mark_messages_read(uuid) from public;
grant execute on function public.mark_messages_read(uuid) to authenticated;

create or replace function public.protect_message_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.body is distinct from new.body or old.sender_id is distinct from new.sender_id then
    raise exception 'Message body and sender cannot be edited.';
  end if;
  return new;
end;
$$;

revoke all on function public.protect_message_fields() from public;

create trigger protect_message_fields
before update on public.messages
for each row execute function public.protect_message_fields();
