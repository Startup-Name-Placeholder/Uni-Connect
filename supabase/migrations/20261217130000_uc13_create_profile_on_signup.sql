create or replace function public.create_profile_on_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_university_id uuid;
  v_placeholder_name text;
begin
  select u.id
  into v_university_id
  from public.universities u
  where lower(u.email_domain) = lower(split_part(btrim(new.email), '@', 2));

  if v_university_id is null then
    raise exception 'No university matches this email domain.'
      using errcode = '23514';
  end if;

  v_placeholder_name := initcap(
    regexp_replace(split_part(btrim(new.email), '@', 1), '[._-]+', ' ', 'g')
  );

  if btrim(v_placeholder_name) = '' then
    v_placeholder_name := 'New Student';
  end if;

  insert into public.profiles (id, university_id, name)
  values (new.id, v_university_id, v_placeholder_name);

  return new;
end;
$$;

revoke all on function public.create_profile_on_signup() from public;

create trigger create_profile_on_signup
after insert on auth.users
for each row execute function public.create_profile_on_signup();
