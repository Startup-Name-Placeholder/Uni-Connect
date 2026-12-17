create or replace function public.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'admin', false);
$$;

create or replace function public.profile_university_id(profile_id uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.university_id
  from public.profiles p
  where p.id = profile_id;
$$;

create or replace function public.is_match_participant(match_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.matches m
    where m.id = is_match_participant.match_id
      and (m.user_a = auth.uid() or m.user_b = auth.uid())
  );
$$;

create or replace function public.protect_profile_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.role() <> 'service_role' and not public.is_app_admin() then
    if old.points is distinct from new.points or old.verified is distinct from new.verified then
      raise exception 'points and verified fields can only be changed by the server';
    end if;
  end if;
  return new;
end;
$$;

create trigger protect_profile_privileged_fields
before update on public.profiles
for each row execute function public.protect_profile_privileged_fields();

create or replace view public.quests_public
with (security_invoker = true) as
select
  id,
  university_id,
  title,
  instructions,
  latitude,
  longitude,
  points,
  created_at
from public.quests;

grant select on public.quests_public to authenticated;
revoke all on public.quests from anon, authenticated;
grant select (
  id,
  university_id,
  title,
  instructions,
  latitude,
  longitude,
  points,
  created_at
) on public.quests to authenticated;

-- Universities
create policy "universities signed-in users read"
on public.universities for select
to authenticated
using (auth.uid() is not null);

create policy "universities admins manage"
on public.universities for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- Profiles
create policy "profiles same university read"
on public.profiles for select
to authenticated
using (
  public.is_app_admin()
  or public.profile_university_id(id) = public.profile_university_id(auth.uid())
);

create policy "profiles owner updates"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "profiles owner deletes"
on public.profiles for delete
to authenticated
using (id = auth.uid());

create policy "profiles admins manage"
on public.profiles for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- Interests
create policy "interests signed-in users read"
on public.interests for select
to authenticated
using (auth.uid() is not null);

create policy "interests admins manage"
on public.interests for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- Profile interests
create policy "profile interests same university read"
on public.profile_interests for select
to authenticated
using (
  public.profile_university_id(profile_id) =
  public.profile_university_id(auth.uid())
);

create policy "profile interests owner insert"
on public.profile_interests for insert
to authenticated
with check (profile_id = auth.uid());

create policy "profile interests owner delete"
on public.profile_interests for delete
to authenticated
using (profile_id = auth.uid());

create policy "profile interests admins manage"
on public.profile_interests for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- Matches
create policy "matches participants read"
on public.matches for select
to authenticated
using (user_a = auth.uid() or user_b = auth.uid());

create policy "matches participants create"
on public.matches for insert
to authenticated
with check (
  status = 'pending'
  and (user_a = auth.uid() or user_b = auth.uid())
);

create policy "matches participants update"
on public.matches for update
to authenticated
using (user_a = auth.uid() or user_b = auth.uid())
with check (user_a = auth.uid() or user_b = auth.uid());

create policy "matches participants close"
on public.matches for delete
to authenticated
using (user_a = auth.uid() or user_b = auth.uid());

-- Quests
create policy "quests same university read"
on public.quests for select
to authenticated
using (
  public.profile_university_id(auth.uid()) = university_id
);

create policy "quests admins manage"
on public.quests for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- Quest sessions
create policy "quest sessions participants read"
on public.quest_sessions for select
to authenticated
using (public.is_match_participant(match_id));

create policy "quest sessions admins manage"
on public.quest_sessions for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- Messages
create policy "messages participants read"
on public.messages for select
to authenticated
using (public.is_match_participant(match_id));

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
  )
);

create policy "messages participants update"
on public.messages for update
to authenticated
using (public.is_match_participant(match_id))
with check (public.is_match_participant(match_id));

create policy "messages admins manage"
on public.messages for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- Badges
create policy "badges signed-in users read"
on public.badges for select
to authenticated
using (auth.uid() is not null);

create policy "badges admins manage"
on public.badges for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- User badges
create policy "user badges owner read"
on public.user_badges for select
to authenticated
using (user_id = auth.uid());

create policy "user badges admins manage"
on public.user_badges for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- Push tokens
create policy "push tokens owner select"
on public.push_tokens for select
to authenticated
using (user_id = auth.uid());

create policy "push tokens owner insert"
on public.push_tokens for insert
to authenticated
with check (user_id = auth.uid());

create policy "push tokens owner delete"
on public.push_tokens for delete
to authenticated
using (user_id = auth.uid());

create policy "push tokens admins manage"
on public.push_tokens for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- Blocks
create policy "blocks blocker read"
on public.blocks for select
to authenticated
using (blocker_id = auth.uid());

create policy "blocks blocker create"
on public.blocks for insert
to authenticated
with check (blocker_id = auth.uid());

create policy "blocks blocker delete"
on public.blocks for delete
to authenticated
using (blocker_id = auth.uid());

create policy "blocks admins manage"
on public.blocks for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

-- Reports
create policy "reports reporter read"
on public.reports for select
to authenticated
using (reporter_id = auth.uid());

create policy "reports reporter create"
on public.reports for insert
to authenticated
with check (reporter_id = auth.uid());

create policy "reports admins manage"
on public.reports for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());
