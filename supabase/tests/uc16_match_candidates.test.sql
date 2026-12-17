begin;

create extension if not exists pgtap;
select plan(8);

insert into public.universities (id, name, email_domain)
values
  ('10000000-0000-0000-0000-000000000001', 'Match University A', 'match-a.test'),
  ('10000000-0000-0000-0000-000000000002', 'Match University B', 'match-b.test');

insert into auth.users (
  id, aud, role, email, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data
)
values
  ('20000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'user-1@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'user-2@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'user-3@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'user-4@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000005', 'authenticated', 'authenticated', 'user-5@match-b.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000006', 'authenticated', 'authenticated', 'user-6@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000007', 'authenticated', 'authenticated', 'user-7@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000008', 'authenticated', 'authenticated', 'user-8@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000009', 'authenticated', 'authenticated', 'user-9@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000010', 'authenticated', 'authenticated', 'user-10@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000011', 'authenticated', 'authenticated', 'user-11@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('20000000-0000-0000-0000-000000000012', 'authenticated', 'authenticated', 'user-12@match-a.test', now(), now(), '{}'::jsonb, '{}'::jsonb);

insert into public.profiles (
  id, university_id, name, major, year, is_adult_confirmed, terms_accepted_at
)
values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Current Student', 'Computer Science', 1, true, now()),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Top Candidate', 'Computer Science', 1, true, now()),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'Lower Candidate', 'Computer Science', 1, true, now()),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'Hidden Candidate', 'Computer Science', 1, true, now()),
  ('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000002', 'Other University', 'Computer Science', 1, true, now()),
  ('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000001', 'Blocked By Current Student', 'Computer Science', 1, true, now()),
  ('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000001', 'Blocked Current Student', 'Computer Science', 1, true, now()),
  ('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000001', 'Pending Match', 'Computer Science', 1, true, now()),
  ('20000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000001', 'Recently Declined', 'Computer Science', 1, true, now()),
  ('20000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000001', 'Recently Closed', 'Computer Science', 1, true, now()),
  ('20000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000001', 'Old Declined Card', 'Physics', 1, true, now()),
  ('20000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000001', 'Incomplete Student', 'Computer Science', 1, false, null);

insert into public.interests (id, name, colour)
values
  ('30000000-0000-0000-0000-000000000001', 'UC16 Art', '#FACC15'),
  ('30000000-0000-0000-0000-000000000002', 'UC16 Gaming', '#22C55E'),
  ('30000000-0000-0000-0000-000000000003', 'UC16 Music', '#FB923C'),
  ('30000000-0000-0000-0000-000000000004', 'UC16 Reading', '#F472B6'),
  ('30000000-0000-0000-0000-000000000005', 'UC16 Sport', '#60A5FA');

insert into public.profile_interests (profile_id, interest_id)
values
  ('20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000004'),
  ('20000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000004'),
  ('20000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000005'),
  ('20000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000006', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000006', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000006', '30000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000007', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000007', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000007', '30000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000008', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000008', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000008', '30000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000009', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000009', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000009', '30000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000010', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000010', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000010', '30000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000011', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000011', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000011', '30000000-0000-0000-0000-000000000004'),
  ('20000000-0000-0000-0000-000000000012', '30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000012', '30000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000012', '30000000-0000-0000-0000-000000000003');

update public.profiles
set hidden = true
where id = '20000000-0000-0000-0000-000000000004';

insert into public.blocks (blocker_id, blocked_id)
values
  ('20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000006'),
  ('20000000-0000-0000-0000-000000000007', '20000000-0000-0000-0000-000000000001');

insert into public.matches (id, user_a, user_b, status, created_at)
values
  ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000008', 'pending', now()),
  ('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000009', 'declined', now() - interval '10 days'),
  ('40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000010', 'closed', now() - interval '29 days'),
  ('40000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000011', 'declined', now() - interval '31 days');

set local role authenticated;
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claim.sub', '20000000-0000-0000-0000-000000000001', true);

select is(
  (select count(*)::integer from public.get_next_match_candidate()),
  1,
  'matching returns at most one candidate'
);

select is(
  (select candidate_id from public.get_next_match_candidate()),
  '20000000-0000-0000-0000-000000000002'::uuid,
  'best eligible candidate ranks above hidden, blocked, cross-university, incomplete, active, and recent candidates'
);

select is(
  (select match_score from public.get_next_match_candidate()),
  28,
  'score adds 10 per shared interest, 5 for same major, and 3 for same year'
);

select is(
  (select jsonb_array_length(shared_interests) from public.get_next_match_candidate()),
  2,
  'candidate result includes the shared interests for the match card'
);

reset role;

insert into public.matches (id, user_a, user_b, status)
values (
  '40000000-0000-0000-0000-000000000005',
  '20000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000002',
  'accepted'
);

set local role authenticated;
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claim.sub', '20000000-0000-0000-0000-000000000001', true);

select is(
  (select candidate_id from public.get_next_match_candidate()),
  '20000000-0000-0000-0000-000000000011'::uuid,
  'cards declined over 30 days ago can return after active and recent matches are excluded'
);

select is(
  (select match_score from public.get_next_match_candidate()),
  23,
  'major and year bonuses do not apply when the major differs'
);

reset role;
update public.profiles
set hidden = true
where id = '20000000-0000-0000-0000-000000000001';

select is(
  (select count(*)::integer from public.get_next_match_candidate()),
  0,
  'a hidden current profile receives no candidates'
);

select ok(
  not has_function_privilege('anon', 'public.get_next_match_candidate()', 'EXECUTE'),
  'candidate matching is not callable by unauthenticated users'
);

select * from finish();
rollback;
