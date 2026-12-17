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
