# LIFEOS

LIFEOS is intended to be a South African career, skills, opportunity, and community ecosystem. This repository contains an early browser-app prototype and is not the complete product. The intended product direction is recorded separately from what the checked-in source currently implements.

> **Current source status:** the default-branch `index.html` imports `/src/main.js`, but `src/main.js` is absent from the checked-in tree. As a result, the current default-branch application entry point is incomplete and an end-to-end running app cannot be verified from this repository state. This documentation change does not add or replace application code.

## What is in this repository

- Vite configuration and a single-page HTML shell.
- Vanilla JavaScript data, state helpers, and view-module files under `src/`.
- Example opportunity, skill-quest, community, and profile data in `src/data.js` and `src/state.js`.
- A local-storage state helper and example profile/content seed data. The presence of these helpers does not establish that the complete flows are wired or usable.

The view files export callbacks that defer to `globalThis.appView...`; the missing entry point means the code that would register and connect those callbacks is not present in the default branch.

## Technology

- JavaScript (ES modules)
- Vite 5
- `@supabase/supabase-js` is declared in `package.json`, but no Supabase client integration, schema, or seed files are present in the current repository tree.

## Local setup and current limitation

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Vite may serve the shell, but the browser cannot load the referenced `/src/main.js` from the current default-branch tree. Restore and verify the application entry point before treating this as a runnable demo. `package.json` does not currently define a build or test script. No lockfile is checked in.

`.env.example` lists `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; the current source does not establish a working integration that consumes them. Do not put credentials in the repository or enter real user data into this prototype.

## Current implementation versus intended direction

| Area | Evidence in the current repository | Status |
| --- | --- | --- |
| Opportunities | `src/data.js` includes explicitly labelled demo opportunities and application-status options | Sample content; no verified live feed or API |
| Skills and quests | Skill vocabulary and sample quest records are defined | Data/model scaffolding; not a verified learning service |
| Profiles and local state | State helper models users and saves selected state to browser local storage | Local prototype helper; no verified server persistence |
| Stories and communities | Example posts, stories, and community categories are present in seed data | Illustrative local data; no live community service verified |
| Messages and connections | Navigation and state shapes are present | No verified real-time or server-backed messaging |
| Marketplace and coach | Navigation/data vocabulary exists | Demo/simulated direction; no verified transactions or AI service |
| Authentication | View-module names exist, but the wiring entry point is missing | No complete, verified authentication flow in this tree |
| Organisations and SkillsBridge | No corresponding implementation was found in the default-branch tree | Product direction only; requirements need alignment with the separate Claude artifact |

## Claude artifact and SkillsBridge direction

The owner has described a separate Claude artifact named LIFEOS with SkillsBridge as the intended product and design reference. That artifact is not included in this repository, and its Markdown export has not been supplied here. The module names below reflect the requested direction, not detailed requirements inferred from an unavailable export.

The intended LIFEOS ecosystem includes **Discover, Connect, Messages, Stories, Communities, Marketplace, SkillsBridge, Opportunities, Organisations, and Ecosystem**. SkillsBridge is intended to become part of the wider LIFEOS ecosystem. The product boundaries, user journeys, data ownership, and integration contracts remain to be mapped against the artifact before implementation decisions are made.

See [product direction](docs/product-direction.md) and [current architecture](docs/architecture/current-state.md).

## Running, testing, and deployment

- **Run:** blocked for the default-branch source by the missing `src/main.js` entry point.
- **Build/tests:** no build or test scripts are defined in `package.json`.
- **API/database:** no API server or database schema is present in this repository tree.
- **Deployment:** no verified deployment or live demo is published.

## Roadmap

1. Restore the missing entry point and make the default branch start/build reproducibly.
2. Compare the supplied Claude artifact export with the repository and agree on a module-by-module scope and acceptance criteria.
3. Decide the authentication, persistence, API, and live-data boundaries before claiming production behavior.
4. Add focused tests and capture genuine desktop/mobile screenshots after the application can run.

These are proposed steps, not completed functionality.

## Screenshots

No genuine application screenshots are included. See the [screenshot checklist](docs/screenshots/README.md); capture product screens only after the entry point is restored and the real running UI can be observed.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) for change expectations and [SECURITY.md](SECURITY.md) for responsible security reporting and prototype data guidance. There is no license file in the current repository; reuse terms are therefore not stated.
