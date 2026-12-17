insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'profile-photos',
  'profile-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "profile photos same university read"
on storage.objects for select
to authenticated
using (
  bucket_id = 'profile-photos'
  and name = (storage.foldername(name))[1] || '/profile-photo'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (
      select 1
      from public.profiles p
      where p.id::text = (storage.foldername(name))[1]
        and p.university_id = public.profile_university_id((select auth.uid()))
    )
  )
);

create policy "profile photos owner insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'profile-photos'
  and name = (select auth.uid())::text || '/profile-photo'
);

create policy "profile photos owner update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'profile-photos'
  and name = (select auth.uid())::text || '/profile-photo'
)
with check (
  bucket_id = 'profile-photos'
  and name = (select auth.uid())::text || '/profile-photo'
);

create policy "profile photos owner delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'profile-photos'
  and name = (select auth.uid())::text || '/profile-photo'
);
