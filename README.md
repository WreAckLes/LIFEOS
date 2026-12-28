![LIFEOS](https://capsule-render.vercel.app/api?type=waving&height=190&color=0%3A1e1b4b%2C100%3Adb2777&text=LIFEOS&fontColor=ffffff&fontSize=34&fontAlignY=36&desc=A%20career-launch%20workspace%20for%20the%20next%20generation&descAlignY=58&descSize=15)

<p align="center">
  <img src="https://img.shields.io/badge/Project-Open%2520Source%2520Portfolio-blueviolet?style=for-the-badge" alt="Project" />
  <img src="https://img.shields.io/github/last-commit/WreAckLes/LIFEOS?style=for-the-badge&color=0ea5e9" alt="Last commit" />
  <img src="https://img.shields.io/github/actions/workflow/status/WreAckLes/LIFEOS/ci.yml?branch=main&style=for-the-badge&label=CI" alt="CI status" />
</p>

<p align="center"><strong>Vanilla JavaScript · Vite · Browser localStorage</strong></p>
<p align="center"><img src="https://skillicons.dev/icons?i=javascript,vite,html,css,git,github&theme=dark" alt="Technology stack" /></p>

---
# LIFEOS

LIFEOS is a South African career-launch prototype for students, graduates and first-time earners. The current vertical slice supports opportunity discovery, saved listings, application stages, skill matching, and personal next-step tasks.

## Stack
- Vite + Vanilla JavaScript
- Vite + vanilla JavaScript
- Browser localStorage for the clearly labeled demo workspace

## Setup
1. `npm install`
2. Run `npm run dev`.

To load imported listings instead of the local samples, start the Django opportunity API from `service-health-dashboard` on port `8000`. Vite proxies `/api` requests to that service during development.

Run the focused domain tests with `npm test` and create a production build with `npm run build`.

## Features
| Area | Status |
| --- | --- |
| Opportunity search and skill-match scoring | Functional with illustrative sample listings |
| Save listings and track application stages | Functional in the local demo workspace |
| Career plan and skill-gap tasks | Functional in the local demo workspace |
| Live vacancies, employer submissions and external applications | Not connected |
| Supabase authentication and cloud persistence | Planned; no Supabase schema or client is active yet |

## Remaining tasks
- Connect a documented, source-cited opportunity feed and expose its freshness.
- Add Supabase migrations, authentication, and row-level security before enabling cloud persistence.
- Add an end-to-end application workflow test and deploy a demo environment.

All current opportunity records are sample data. LIFEOS does not submit applications or contact employers.
