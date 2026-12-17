create or replace function public.get_next_match_candidate()
returns table (
  candidate_id uuid,
  name text,
  photo_url text,
  major text,
  year smallint,
  verified boolean,
  match_score integer,
  shared_interests jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  with current_profile as (
    select p.id, p.university_id, p.major, p.year
    from public.profiles p
    where p.id = (select auth.uid())
      and p.hidden = false
      and p.is_adult_confirmed = true
      and p.terms_accepted_at is not null
      and (
        select count(*)
        from public.profile_interests pi
        where pi.profile_id = p.id
      ) >= 3
  ),
  eligible_candidates as (
    select p.*
    from public.profiles p
    join current_profile me on me.university_id = p.university_id
    where p.id <> me.id
      and p.hidden = false
      and p.is_adult_confirmed = true
      and p.terms_accepted_at is not null
      and (
        select count(*)
        from public.profile_interests pi
        where pi.profile_id = p.id
      ) >= 3
      and not exists (
        select 1
        from public.blocks b
        where (b.blocker_id = me.id and b.blocked_id = p.id)
           or (b.blocker_id = p.id and b.blocked_id = me.id)
      )
      and not exists (
        select 1
        from public.matches m
        where (
          (m.user_a = me.id and m.user_b = p.id)
          or (m.user_b = me.id and m.user_a = p.id)
        )
          and (
            m.status in ('pending', 'accepted')
            or (
              m.status in ('declined', 'closed')
              and m.created_at >= now() - interval '30 days'
            )
          )
      )
  ),
  scored_candidates as (
    select
      candidate.id as candidate_id,
      candidate.name,
      candidate.photo_url,
      candidate.major,
      candidate.year,
      candidate.verified,
      (
        shared.interest_count * 10
        + case
            when nullif(lower(btrim(candidate.major)), '') is not null
             and nullif(lower(btrim(me.major)), '') = nullif(lower(btrim(candidate.major)), '')
            then 5
            else 0
          end
        + case
            when candidate.year is not null and candidate.year = me.year then 3
            else 0
          end
      )::integer as match_score,
      shared.shared_interests,
      candidate.created_at
    from eligible_candidates candidate
    cross join current_profile me
    cross join lateral (
      select
        count(*)::integer as interest_count,
        coalesce(
          jsonb_agg(
            jsonb_build_object(
              'id', interest.id,
              'name', interest.name,
              'colour', interest.colour
            )
            order by interest.name
          ),
          '[]'::jsonb
        ) as shared_interests
      from public.profile_interests candidate_interest
      join public.profile_interests current_interest
        on current_interest.interest_id = candidate_interest.interest_id
       and current_interest.profile_id = me.id
      join public.interests interest
        on interest.id = candidate_interest.interest_id
      where candidate_interest.profile_id = candidate.id
    ) shared
  )
  select
    candidate_id,
    name,
    photo_url,
    major,
    year,
    verified,
    match_score,
    shared_interests
  from scored_candidates
  order by match_score desc, created_at asc, candidate_id asc
  limit 1;
$$;

revoke all on function public.get_next_match_candidate() from public, anon;
grant execute on function public.get_next_match_candidate() to authenticated;
