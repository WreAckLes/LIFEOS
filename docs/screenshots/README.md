# LIFEOS screenshot checklist

**Status:** not captured. The current default branch is not demonstrably runnable because `index.html` references a missing `src/main.js`. Do not create or publish screenshots until the actual app can run.

After restoring the entry point, capture genuine screenshots from the running app and record the commit, browser, viewport, and whether content is sample data.

- [ ] `desktop/dashboard-desktop.png` — initial dashboard / current focus.
- [ ] `desktop/discover-opportunities.png` — opportunity discovery with visible demo/live-data labeling.
- [ ] `desktop/skillsbridge-learning.png` — SkillsBridge only after a real implementation exists; do not mock the Claude artifact as a shipped feature.
- [ ] `desktop/community-messages.png` — community or messaging workflow, if implemented.
- [ ] `desktop/marketplace.png` — marketplace only if a real, safe workflow exists.
- [ ] `desktop/authentication-screen.png` — use a safe demo account only; never expose real credentials or personal data.
- [ ] `desktop/empty-error-loading.png` — representative empty, loading, and error states.
- [ ] `mobile/dashboard-mobile.png` — narrow viewport around 390 px wide.
- [ ] `mobile/discover-mobile.png` — responsive discovery flow.

Use screenshots as evidence of the checked-in implementation, not as evidence of backend persistence, live data, or deployment unless those are independently verified.
