begin;

create extension if not exists pgtap;
select plan(6);

insert into public.universities (name, email_domain)
values ('UC-10 Test University', 'uc10-test.edu');

set local role anon;

select is(
  public.is_supported_university_email('student@uc10-test.edu'),
  true,
  'supported university email is accepted'
);

select is(
  public.is_supported_university_email('student@UC10-TEST.EDU'),
  true,
  'email domain matching is case-insensitive'
);

select is(
  public.is_supported_university_email('student@unsupported.edu'),
  false,
  'unsupported email domain is rejected'
);

select is(
  public.is_supported_university_email('not-an-email'),
  false,
  'malformed email is rejected'
);

reset role;

select lives_ok(
  $$insert into auth.users (
      id, aud, role, email, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data
    )
    values (
      '60000000-0000-0000-0000-000000000001',
      'authenticated',
      'authenticated',
      'student@uc10-test.edu',
      now(),
      now(),
      '{}'::jsonb,
      '{}'::jsonb
    )$$,
  'supported university address can create an auth user'
);

select throws_ok(
  $$insert into auth.users (
      id, aud, role, email, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data
    )
    values (
      '60000000-0000-0000-0000-000000000002',
      'authenticated',
      'authenticated',
      'student@unsupported.edu',
      now(),
      now(),
      '{}'::jsonb,
      '{}'::jsonb
    )$$,
  '23514',
  'Only supported university email addresses may be used.',
  'auth user creation rejects unsupported university domains'
);

select * from finish();
rollback;
