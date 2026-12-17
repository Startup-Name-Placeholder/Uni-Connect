# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## UC-03 staging setup

The initial schema is in `migrations/20261217090000_uc03_initial_schema.sql`.

To run the schema locally:

```sh
npx supabase start
npx supabase db reset
```

For a hosted staging project:

1. Create a separate Supabase staging project.
2. Run `npx supabase link --project-ref <staging-project-ref>`.
3. Run `npx supabase db push`.

Do not commit staging or production credentials. Use Supabase environment variables and EAS secrets for app configuration.

## UC-04 access rules

The UC-04 migration adds RLS policies and a safe quest view that omits `qr_code`.
Run the access-rule tests locally after starting Docker:

```sh
npx supabase start
npx supabase db reset
npx supabase test db
```

## UC-11 profile photos

The UC-11 migration creates the private `profile-photos` bucket. Profile images are limited to 5 MiB and JPEG, PNG, or WebP. Users can replace/delete only their own `user-id/profile-photo` object; signed-in students at the same university can read photos using expiring signed URLs.

## UC-10 university email sign-in

The UC-10 migration adds a public email-domain validation RPC and rejects unsupported email addresses when an auth user is created or changes email. Add each supported university and its email domain to `public.universities`; the table has no preconfigured institutions.

Copy `frontend/.env.example` to `frontend/.env` and set the staging project's URL and anon key. Configure Supabase Auth to send a 6-digit code by changing the email template to include `{{ .Token }}` (rather than only the confirmation link). Apply the migration with `npx supabase db push`, then run `npx supabase test db`.

## UC-16 matching

`public.get_next_match_candidate()` returns the single highest-scoring eligible candidate for the authenticated user, including shared-interest labels for the match card. It requires a visible, same-university profile with at least three interests and completed 18+/terms confirmations.

The current schema has no friends relation yet. Until UC-19 adds one, active `pending` and `accepted` matches are excluded as existing connections; UC-19 should update this function to consult the friends relation. UC-14's app service still uses mock interests, so live matching requires connecting it to `public.profile_interests`. UC-16 tests use transaction-scoped dummy students and interests and do not add sample users to seed data.
