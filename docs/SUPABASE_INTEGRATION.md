# LIFEOS Supabase integration

This branch adds a Supabase client and a schema-aligned data-access layer for the existing LIFEOS database.

## Configuration

For local development, copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` plus `VITE_SUPABASE_ANON_KEY` to the project URL and publishable key.

For GitHub Actions builds, add repository Actions secrets with those exact names. On GitHub mobile: open the repository, choose Settings, then Secrets and variables → Actions → New repository secret. Add the project URL as `VITE_SUPABASE_URL` and the publishable key as `VITE_SUPABASE_ANON_KEY`. Never add a `service_role` or secret key.

The application can be built with `npm run build`; the repository workflow runs tests and a build when triggered.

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

The career-launch screens now use Supabase authentication and load the signed-in user's profile, active/published opportunities, saved opportunities, application tracker, and skills. Profile edits, saving/removing opportunities, self-selected skill changes, application creation, and status changes write to Supabase. Education and experience API operations are available for the next UI phase.

The previous forced demo account and local-storage career data have been removed from this career-launch entry point. Row Level Security remains the authorization boundary. No database migration is required for this integration.

The UI has not yet migrated every LIFEOS ecosystem area (feed, communities, messages, marketplace, finance, and quests). Those remain separate phases and must not be presented as live database-backed features yet.
