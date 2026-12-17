begin;

create extension if not exists pgtap;
select plan(12);

insert into public.universities (id, name, email_domain)
values
  ('10000000-0000-0000-0000-000000000001', 'University A', 'a.ac.za'),
  ('10000000-0000-0000-0000-000000000002', 'University B', 'b.ac.za');

insert into auth.users (
  id, aud, role, email, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data
)
values
  (
    '20000000-0000-0000-0000-000000000001',
    'authenticated',
    'authenticated',
    'user-a@a.ac.za',
    now(),
    now(),
    '{}'::jsonb,
    '{}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    'authenticated',
    'authenticated',
    'user-c@a.ac.za',
    now(),
    now(),
    '{}'::jsonb,
    '{}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    'authenticated',
    'authenticated',
    'user-b@b.ac.za',
    now(),
    now(),
    '{}'::jsonb,
    '{}'::jsonb
  );

insert into public.profiles (id, university_id, name)
values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'User A'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'User C'),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 'User B');

insert into public.matches (id, user_a, user_b, status)
values (
  '30000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000002',
  'accepted'
);

insert into public.messages (id, match_id, sender_id, body)
values (
  '40000000-0000-0000-0000-000000000001',
  '30000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  'Private match message'
);

insert into public.quests (
  id, university_id, title, instructions, latitude, longitude, qr_code, points
)
values (
  '50000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000001',
  'Library landmark',
  'Meet at the entrance',
  -26.1,
  28.1,
  'SECRET-QR-CODE',
  50
);

insert into public.push_tokens (user_id, token)
values (
  '20000000-0000-0000-0000-000000000001',
  'test-token-a'
);

insert into public.reports (reporter_id, reported_id, reason)
values (
  '20000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000002',
  'Test report'
);

set local role authenticated;
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
  'request.jwt.claim.sub',
  '20000000-0000-0000-0000-000000000001',
  true
);

select is(
  (select count(*)::int from public.profiles),
  2,
  'same-university profiles are visible'
);

select is(
  (select count(*)::int from public.matches),
  1,
  'match participants can read their match'
);

select is(
  (select count(*)::int from public.messages),
  1,
  'match participants can read their messages'
);

select is(
  (select count(*)::int from public.quests_public),
  1,
  'same-university quests are visible'
);

select is(
  (select count(*)::int
   from information_schema.columns
   where table_schema = 'public'
     and table_name = 'quests_public'
     and column_name = 'qr_code'),
  0,
  'public quest view never exposes qr_code'
);

select is(
  (select count(*)::int from public.push_tokens),
  1,
  'push token owner can read their token'
);

select is(
  (select count(*)::int from public.reports),
  1,
  'reporter can read their report'
);

select lives_ok(
  $$update public.profiles
    set name = 'Updated User A'
    where id = auth.uid()$$,
  'profile owner can update allowed fields'
);

select throws_ok(
  $$update public.profiles
    set points = 999
    where id = auth.uid()$$,
  'P0001',
  null,
  'users cannot change their points'
);

select set_config(
  'request.jwt.claim.sub',
  '20000000-0000-0000-0000-000000000003',
  true
);

select is(
  (select count(*)::int from public.matches),
  0,
  'outsider cannot read another pair match'
);

select is(
  (select count(*)::int from public.messages),
  0,
  'outsider cannot read another pair chat'
);

select is(
  (select count(*)::int from public.push_tokens),
  0,
  'outsider cannot read another user push token'
);

select * from finish();
rollback;
