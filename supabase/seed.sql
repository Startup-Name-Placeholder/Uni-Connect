insert into public.interests (name, colour)
values
  ('Sports', '#FACC15'),
  ('Music', '#22C55E'),
  ('Gaming', '#FB923C'),
  ('Societies', '#F472B6'),
  ('Technology', '#60A5FA')
on conflict (name) do nothing;

insert into public.badges (name, quests_required)
values
  ('Explorer', 1),
  ('Trailblazer', 5),
  ('Campus Legend', 10)
on conflict (name) do nothing;

-- UC-08 placeholder university: replace this name/domain for the launch campus.
insert into public.universities (name, email_domain, latitude, longitude)
values ('Uni+Connect Placeholder University', 'uniconnect.example', -26.2041, 28.0473)
on conflict (email_domain) do update
set name = excluded.name,
    latitude = excluded.latitude,
    longitude = excluded.longitude;

-- UC-08 starter quests: coordinates and QR values are dev-only placeholders.
with placeholder_university as (
  select id
  from public.universities
  where email_domain = 'uniconnect.example'
)
insert into public.quests (university_id, title, instructions, latitude, longitude, qr_code, points)
select placeholder_university.id, quest.title, quest.instructions,
       quest.latitude, quest.longitude, quest.qr_code, quest.points
from placeholder_university
cross join (
  values
    ('Library landmark', 'Meet at the main library entrance.', -26.2041, 28.0473, 'DEV_ONLY_UC08_LIBRARY', 50),
    ('Coffee break', 'Meet at a campus food spot.', -26.2042, 28.0474, 'DEV_ONLY_UC08_COFFEE', 50),
    ('Find help', 'Visit the student support office together.', -26.2043, 28.0475, 'DEV_ONLY_UC08_HELP', 75),
    ('Society hunt', 'Visit a club or society stand.', -26.2044, 28.0476, 'DEV_ONLY_UC08_SOCIETY', 100)
) as quest(title, instructions, latitude, longitude, qr_code, points)
where not exists (
  select 1
  from public.quests existing
  where existing.university_id = placeholder_university.id
    and existing.title = quest.title
);
