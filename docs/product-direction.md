# LIFEOS product direction

## Source and confidence

The owner has identified a separate Claude artifact called LIFEOS with SkillsBridge as the intended product and design reference. The artifact is not part of this repository, and its Markdown export was not available during this documentation pass. This page records only the module names and product direction supplied by the owner; it does not claim to reproduce the artifact's detailed workflows or design.

## Intended ecosystem modules

| Module | Current repository evidence | Intended status |
| --- | --- | --- |
| Discover | Opportunity and skill-quest sample data; current end-to-end flow is not verified | Product module to align with the artifact |
| Connect | People/community-related navigation and sample data | Product module to align with the artifact |
| Messages | Message view module and local state shapes | Product direction; no server-backed or real-time messaging verified |
| Stories | Example stories in local demo data | Product direction; no live publishing/service verified |
| Communities | Circle/community data and a view module | Product direction; no shared backend verified |
| Marketplace | Marketplace data vocabulary and view module | Product direction; no verified transaction flow |
| SkillsBridge | No implementation found in current default-branch tree | Intended capability; requirements and integration remain to be specified |
| Opportunities | Sample records explicitly labelled as demo | Product direction; no live source or freshness guarantees |
| Organisations | No implementation found in current default-branch tree | Product direction; roles, verification, and permissions remain undefined |
| Ecosystem | No single current implementation boundary | Product concept spanning the modules above |

## SkillsBridge within LIFEOS

The requested direction is for SkillsBridge to be integrated into the LIFEOS ecosystem, rather than treated as an unrelated standalone product. The exact experience, data model, user journeys, and integration seams must be confirmed against the Claude artifact export before implementation. This repository currently contains no SkillsBridge code or integration.

## Decisions and requirements to resolve before implementation

- **Authentication:** identity provider, account lifecycle, session handling, and authorization roles. Current view names are not evidence of working authentication.
- **Persistence:** authoritative data store, retention, privacy, migrations, backup, and offline behavior. Current localStorage is browser-local and is not shared server persistence.
- **APIs:** service boundaries and contracts for profiles, learning/skills, opportunities, organisations, messages, communities, and marketplace activity.
- **Live data:** named sources, terms of use, provenance, update cadence, validation, and stale-data behavior for opportunities and other external content.
- **Trust and safety:** moderation/reporting, organization verification, message protections, and marketplace safeguards if those modules are in scope.
- **Testing and operations:** acceptance criteria, automated coverage, monitoring, deployment, and incident ownership.

These are planning considerations, not implemented capabilities or final architecture decisions.

## Suggested alignment sequence

1. Add the Claude artifact's Markdown export to the working discussion or provide it separately; do not treat it as application source code.
2. Build a requirements traceability map from each artifact module and user journey to current repository code (or mark it unimplemented).
3. Agree on MVP boundaries, data ownership, and acceptance criteria.
4. Implement only after the current app entry point is restored and the intended design is reconciled with the repository.
