# LIFEOS original prototype restoration

## Target

Restore the original LIFEOS ecosystem prototype supplied as `lifeos-prototype-source.zip`. The original ecosystem is the product baseline; the career-launch-only entry point is not the intended final application.

## Confirmed source baseline

- Original prototype assets: `public/prototype/engine.js`, `public/prototype/ecosystem.js`, and `public/prototype/styles.css`.
- Prototype entry page: `index.html`.
- The ZIP also contains the existing Supabase client and career/opportunity data-access layer under `src/lib` and `src/services`.
- Original prototype modules include Home, Pulse, Money, AI Coach, Discover, Connect, Messages, Stories, Communities, Marketplace, SkillsBridge, Opportunities, Organisations, and Ecosystem.
- The current prototype explicitly labels many functions as local/demo-only. Those labels must remain until the corresponding live service has been implemented and tested.

## Live Supabase audit (2026-12-23)

Project: LIFEOS Project (`tndvnrycrfxgtbtszetr`), PostgreSQL 17, healthy.

- 13 public tables were found; all have Row Level Security enabled.
- Three migrations are recorded in the live project.
- One profile row exists; no other rows were reported in the inspected public tables.
- Existing foundation includes profiles, connections, blocks, skills, user skills, education, experience, organisations, opportunities, opportunity skills, saved opportunities, dismissed opportunities, and applications.
- Auth profile-creation trigger exists.
- No Edge Functions were found.
- Supabase security checks report leaked-password protection disabled. Enable it in Auth settings if the project plan supports it.

## Restoration rules

1. Preserve the existing production Supabase project and user data.
2. Do not put a Supabase secret/service-role key in browser code, repository files, or public build variables.
3. Use only a publishable key in the browser and enforce access through RLS.
4. Add schema and policies for ecosystem modules only after matching them to the actual prototype behaviours.
5. Keep demo/sample content clearly labelled until replaced with real data.
6. Do not replace `main` until the original source is imported, builds, tests, and passes functional/security checks.
7. Prefer a reviewed pull request and normal merge over force-pushing or deleting history.

## Current status

- [x] Restoration branch created.
- [x] Original source ZIP inspected.
- [x] Existing automated tests passed (9 tests).
- [x] Live Supabase project and schema audited read-only.
- [ ] Import the complete original source ZIP into this branch.
- [ ] Wire prototype authentication and profile state to Supabase.
- [ ] Implement and test ecosystem data services with RLS.
- [ ] Verify production build and GitHub Pages deployment.
- [ ] Review and merge the restoration pull request into `main`.

The ZIP import is not complete yet. This status file does not represent a completed application restoration.
