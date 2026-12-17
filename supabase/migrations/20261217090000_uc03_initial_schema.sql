create extension if not exists pgcrypto;

create table public.universities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email_domain text not null unique,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  constraint universities_latitude_check check (latitude is null or latitude between -90 and 90),
  constraint universities_longitude_check check (longitude is null or longitude between -180 and 180)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  university_id uuid not null references public.universities(id),
  name text not null,
  photo_url text,
  major text,
  year smallint,
  points integer not null default 0,
  verified boolean not null default false,
  hidden boolean not null default false,
  is_adult_confirmed boolean not null default false,
  terms_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  constraint profiles_points_check check (points >= 0),
  constraint profiles_year_check check (year is null or year between 1 and 6),
  constraint profiles_adult_terms_check check (
    not is_adult_confirmed or terms_accepted_at is not null
  )
);

create table public.interests (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  colour text not null,
  created_at timestamptz not null default now()
);

create table public.profile_interests (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  interest_id uuid not null references public.interests(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, interest_id)
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint matches_users_check check (user_a <> user_b),
  constraint matches_status_check check (
    status in ('pending', 'accepted', 'declined', 'closed')
  )
);

create table public.quests (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id) on delete cascade,
  title text not null,
  instructions text not null,
  latitude double precision not null,
  longitude double precision not null,
  qr_code text not null,
  points integer not null,
  created_at timestamptz not null default now(),
  constraint quests_points_check check (points >= 0),
  constraint quests_latitude_check check (latitude between -90 and 90),
  constraint quests_longitude_check check (longitude between -180 and 180)
);

create table public.quest_sessions (
  id uuid primary key default gen_random_uuid(),
  quest_id uuid not null references public.quests(id) on delete cascade,
  match_id uuid not null references public.matches(id) on delete cascade,
  status text not null default 'pending',
  a_scanned_at timestamptz,
  b_scanned_at timestamptz,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint quest_sessions_status_check check (
    status in ('pending', 'active', 'completed', 'cancelled', 'expired')
  ),
  constraint quest_sessions_expiry_check check (expires_at >= created_at),
  unique (quest_id, match_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  sent_at timestamptz not null default now(),
  read_at timestamptz,
  constraint messages_body_check check (length(btrim(body)) > 0)
);

create table public.badges (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  quests_required integer not null,
  created_at timestamptz not null default now(),
  constraint badges_quests_required_check check (quests_required > 0)
);

create table public.user_badges (
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

create table public.push_tokens (
  user_id uuid not null references public.profiles(id) on delete cascade,
  token text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, token)
);

create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint blocks_users_check check (blocker_id <> blocked_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  constraint reports_users_check check (reporter_id <> reported_id),
  constraint reports_reason_check check (length(btrim(reason)) > 0),
  constraint reports_status_check check (
    status in ('open', 'reviewing', 'resolved', 'dismissed')
  )
);

create index profiles_university_id_idx on public.profiles(university_id);
create index profile_interests_interest_id_idx on public.profile_interests(interest_id);
create index matches_user_a_idx on public.matches(user_a);
create index matches_user_b_idx on public.matches(user_b);
create index matches_status_idx on public.matches(status);
create index quests_university_id_idx on public.quests(university_id);
create index quest_sessions_match_id_idx on public.quest_sessions(match_id);
create index quest_sessions_status_idx on public.quest_sessions(status);
create index messages_match_id_sent_at_idx on public.messages(match_id, sent_at desc);
create index push_tokens_user_id_idx on public.push_tokens(user_id);
create index blocks_blocked_id_idx on public.blocks(blocked_id);
create index reports_reported_id_idx on public.reports(reported_id);
create index reports_status_idx on public.reports(status);

alter table public.universities enable row level security;
alter table public.profiles enable row level security;
alter table public.interests enable row level security;
alter table public.profile_interests enable row level security;
alter table public.matches enable row level security;
alter table public.quests enable row level security;
alter table public.quest_sessions enable row level security;
alter table public.messages enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.push_tokens enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
