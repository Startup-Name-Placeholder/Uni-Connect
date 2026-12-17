begin;

create extension if not exists pgtap;
select plan(3);

insert into public.universities (name, email_domain)
values ('UC-13 Test University', 'uc13-test.edu');

select lives_ok(
  $$insert into auth.users (
      id, aud, role, email, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data
    )
    values (
      '70000000-0000-0000-0000-000000000001',
      'authenticated',
      'authenticated',
      'jane.doe@uc13-test.edu',
      now(),
      now(),
      '{}'::jsonb,
      '{}'::jsonb
    )$$,
  'supported auth user creation succeeds'
);

select is(
  (select name from public.profiles where id = '70000000-0000-0000-0000-000000000001'),
  'Jane Doe',
  'signup trigger creates the profile with a placeholder name'
);

select throws_ok(
  $$insert into auth.users (
      id, aud, role, email, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data
    )
    values (
      '70000000-0000-0000-0000-000000000002',
      'authenticated',
      'authenticated',
      'student@unmatched-uc13.edu',
      now(),
      now(),
      '{}'::jsonb,
      '{}'::jsonb
    )$$,
  '23514',
  null,
  'signup trigger rejects an unmatched university domain'
);

select * from finish();
rollback;
