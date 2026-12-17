begin;

create extension if not exists pgtap;
select plan(9);

insert into public.universities (id,name,email_domain)
values
  ('30000000-0000-0000-0000-000000000001','A','invites-a.ac.za'),
  ('30000000-0000-0000-0000-000000000002','B','invites-b.ac.za');

insert into auth.users (
  id,aud,role,email,created_at,updated_at,raw_app_meta_data,raw_user_meta_data
) values
  ('40000000-0000-0000-0000-000000000001','authenticated','authenticated','sender@invites-a.ac.za',now(),now(),'{}','{}'),
  ('40000000-0000-0000-0000-000000000002','authenticated','authenticated','recipient@invites-a.ac.za',now(),now(),'{}','{}'),
  ('40000000-0000-0000-0000-000000000003','authenticated','authenticated','stranger@invites-a.ac.za',now(),now(),'{}','{}'),
  ('40000000-0000-0000-0000-000000000004','authenticated','authenticated','other@invites-b.ac.za',now(),now(),'{}','{}');

insert into public.quests (id,university_id,title,instructions,latitude,longitude,qr_code,points)
values ('50000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','Test','Test',0,0,'test',50);

select throws_ok(
  $$set local role authenticated;
    set local request.jwt.claim.sub = '40000000-0000-0000-0000-000000000001';
    select public.send_quest_invite('40000000-0000-0000-0000-000000000004','50000000-0000-0000-0000-000000000001')$$,
  'P0001',
  null,
  'cross-university invite is rejected'
);

reset role;
set local role authenticated;
set local request.jwt.claim.sub = '40000000-0000-0000-0000-000000000001';
select public.send_quest_invite('40000000-0000-0000-0000-000000000002','50000000-0000-0000-0000-000000000001');
reset role;

select throws_ok(
  $$set local role authenticated;
    set local request.jwt.claim.sub = '40000000-0000-0000-0000-000000000001';
    select public.respond_to_invite((select id from public.matches where user_a='40000000-0000-0000-0000-000000000001'), true)$$,
  'P0001',
  null,
  'inviter cannot respond to own invite'
);

select lives_ok(
  $$set local role authenticated;
    set local request.jwt.claim.sub = '40000000-0000-0000-0000-000000000002';
    select public.respond_to_invite((select id from public.matches where user_a='40000000-0000-0000-0000-000000000001'), true)$$,
  'recipient can accept invite'
);

select throws_ok(
  $$set local role authenticated;
    set local request.jwt.claim.sub = '40000000-0000-0000-0000-000000000003';
    insert into public.messages (match_id,sender_id,body) values (
      (select id from public.matches where user_a='40000000-0000-0000-0000-000000000001'),
      '40000000-0000-0000-0000-000000000003','outsider')$$,
  '42501',
  null,
  'stranger cannot send in chat'
);

reset role;
set local role authenticated;
set local request.jwt.claim.sub = '40000000-0000-0000-0000-000000000003';
select is(
  (select count(*)::int from public.messages
   where match_id=(select id from public.matches where user_a='40000000-0000-0000-0000-000000000001')),
  0,
  'stranger cannot read chat'
);
reset role;

update public.quest_sessions
set expires_at = now() - interval '1 minute'
where match_id=(select id from public.matches where user_a='40000000-0000-0000-0000-000000000001');

select throws_ok(
  $$set local role authenticated;
    set local request.jwt.claim.sub = '40000000-0000-0000-0000-000000000002';
    select public.respond_to_invite((select id from public.matches where user_a='40000000-0000-0000-0000-000000000001'), true)$$,
  'P0001',
  'Invite expired',
  'expired invite cannot be accepted'
);

select throws_ok(
  $$set local role authenticated;
    set local request.jwt.claim.sub = '40000000-0000-0000-0000-000000000001';
    select public.send_quest_invite('40000000-0000-0000-0000-000000000002','50000000-0000-0000-0000-000000000001')$$,
  'P0001',
  null,
  '30-day cooldown is enforced'
);

select lives_ok(
  $$set local role authenticated;
    set local request.jwt.claim.sub = '40000000-0000-0000-0000-000000000002';
    select public.block_user('40000000-0000-0000-0000-000000000001')$$,
  'block helper closes relationship'
);

select throws_ok(
  $$set local role authenticated;
    set local request.jwt.claim.sub = '40000000-0000-0000-0000-000000000001';
    insert into public.messages (match_id,sender_id,body) values (
      (select id from public.matches where user_a='40000000-0000-0000-0000-000000000001'),
      '40000000-0000-0000-0000-000000000001','blocked')$$,
  '42501',
  null,
  'blocked user cannot message'
);

select * from finish();
rollback;
