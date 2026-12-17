begin;

create extension if not exists pgtap;
select plan(7);

select is(
  (select public from storage.buckets where id = 'profile-photos'),
  false,
  'profile photos are stored in a private bucket'
);

select is(
  (select file_size_limit from storage.buckets where id = 'profile-photos'),
  5242880::bigint,
  'profile photos have a 5 MiB upload limit'
);

select is(
  (
    select array_agg(allowed_mime_type order by allowed_mime_type)
    from storage.buckets,
      unnest(allowed_mime_types) as allowed_mime_type
    where id = 'profile-photos'
  ),
  array['image/jpeg', 'image/png', 'image/webp']::text[],
  'only supported image types can be uploaded'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'profile photos owner insert'
      and with_check like '%auth.uid%'
      and with_check like '%profile-photos%'
  ),
  'uploads are restricted to the signed-in user photo path'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'profile photos owner update'
      and qual like '%auth.uid%'
      and with_check like '%auth.uid%'
  ),
  'replacements require ownership of both old and new paths'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'profile photos owner delete'
      and qual like '%auth.uid%'
  ),
  'deletion is restricted to the photo owner'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'profile photos same university read'
      and qual like '%profile_university_id%'
  ),
  'photo reads are limited to the owner and same-university students'
);

select * from finish();
rollback;
