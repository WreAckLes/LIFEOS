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
