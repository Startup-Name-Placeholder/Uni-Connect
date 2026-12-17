create or replace function public.is_supported_university_email(email_to_check text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    email_to_check ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
    and exists (
      select 1
      from public.universities u
      where lower(u.email_domain) =
        lower(split_part(btrim(email_to_check), '@', 2))
    ),
    false
  );
$$;

revoke all on function public.is_supported_university_email(text) from public;
grant execute on function public.is_supported_university_email(text)
  to anon, authenticated;

create or replace function public.enforce_university_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_supported_university_email(new.email) then
    raise exception 'Only supported university email addresses may be used.'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger enforce_university_email
before insert or update of email on auth.users
for each row execute function public.enforce_university_email();
