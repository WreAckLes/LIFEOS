# LIFEOS Supabase integration

This branch adds a Supabase client and a schema-aligned data-access layer for the existing LIFEOS database.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` to the project URL.
3. Set `VITE_SUPABASE_ANON_KEY` to the publishable key (or legacy anon key).
4. Run `npm install`, then `npm run dev`.

Do not use a Supabase `service_role` key in browser code, environment variables prefixed with `VITE_`, GitHub, or a public deployment.

## Database compatibility

The data layer targets the existing schema, not the abandoned foundation migration:

- `profiles.id` is the authenticated user's UUID; the existing auth trigger creates the profile.
- `opportunities.id` and `opportunity_skills.opportunity_id` are bigint.
- `skills.id` and `opportunity_skills.skill_id` are integer.
- Opportunity types, work modes, account types, visibility values, and application statuses must use the exact CHECK-constraint values in the live database.
- Saved opportunities and applications use their existing composite unique/primary keys.
- `user_skills` has no surrogate ID; the user/skill pair is the natural key.

## Current scope

The API modules provide authentication, own-profile access, published opportunity reads, saved opportunities, application tracking, self-reported skills, education, and experience operations. Row Level Security remains the authorization boundary; the browser must never supply another user's ID.

The existing demo UI has not yet been switched over to these APIs. Until that UI migration is completed, do not treat local demo data as persisted server data. No database migration is required for this integration.
