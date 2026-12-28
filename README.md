![LIFEOS](https://capsule-render.vercel.app/api?type=waving&height=190&color=0%3A1e1b4b%2C100%3Adb2777&text=LIFEOS&fontColor=ffffff&fontSize=34&fontAlignY=36&desc=A%20career-launch%20workspace%20for%20the%20next%20generation&descAlignY=58&descSize=15)

<p align="center">
  <img src="https://img.shields.io/badge/Project-Portfolio-Project-blueviolet?style=for-the-badge" alt="Project" />
  <img src="https://img.shields.io/github/last-commit/WreAckLes/LIFEOS?style=for-the-badge&color=0ea5e9" alt="Last commit" />
  <img src="https://img.shields.io/github/actions/workflow/status/WreAckLes/LIFEOS/ci.yml?branch=main&style=for-the-badge&label=CI" alt="CI status" />
</p>

<p align="center"><strong>Vanilla JavaScript · Vite · Supabase · PostgreSQL</strong></p>
<p align="center"><img src="https://skillicons.dev/icons?i=javascript,vite,html,css,supabase,postgres,git,github&theme=dark" alt="Technology stack" /></p>

---

# LIFEOS

LIFEOS is a South African career-launch platform for students, graduates and first-time earners. The current checked-in application provides an authenticated career workspace for discovering opportunities, managing saved listings, tracking applications, and maintaining a profile and skills.

## Product direction

The broader LIFEOS vision is a connected personal and professional ecosystem spanning career development, learning, community, communication and opportunity discovery. The current default-branch implementation is a career-launch vertical slice; it is not yet the complete original ecosystem prototype.

## Current implementation

- Vanilla JavaScript application bundled with Vite.
- Supabase authentication and signed-in user sessions.
- Profile data loaded from Supabase.
- Active and published opportunity listings loaded from the database.
- Saved opportunities and application tracking backed by Supabase.
- User-selected skills and profile activity connected to the current data-access layer.
- Browser build configuration uses the Supabase URL and publishable/anon key only.

**Important scope boundary:** the current implementation does not yet migrate every broader LIFEOS ecosystem area, including feed, communities, messages, marketplace, finance and quests. Those areas must not be described as live database-backed features until implemented and verified.

## Data and security

- Opportunity listings are limited to active and published records.
- Row Level Security (RLS) is the database authorization boundary.
- Never put a Supabase service-role or secret key in browser code, a `VITE_*` variable, GitHub Actions build output or a public deployment.
- Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` locally using `.env.local`.
- Current application data is not a substitute for a production security review. Do not enter sensitive personal, employment or financial information into an unreviewed demo.

## Setup

1. Install Node.js 22 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the intended Supabase project URL and publishable/anon key.
5. Run `npm run dev`.

Create a production build with `npm run build`. Run the automated test suite with `npm test`.

## Quality checks

The default CI workflow installs dependencies, runs the Node test suite and builds the application. Separate workflows cover CodeQL, dependency review, GitHub Pages deployment and the Supabase integration branch/PR checks. A passing build does not by itself verify production database policies, deployment configuration or every user journey.

## Documentation

- [Contribution guide](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Restoration status](docs/RESTORATION_STATUS.md)
- [Supabase integration notes](docs/SUPABASE_INTEGRATION.md)
- [Original prototype upload notes](docs/RESTORE_UPLOAD.md)

## Project status

**Career-launch vertical slice with Supabase-backed account and opportunity workflows.** The broader original LIFEOS ecosystem restoration remains a separate, incomplete phase. The current implementation must not be presented as the full original prototype or as a production-ready service.
