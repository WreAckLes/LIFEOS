# LIFEOS current repository architecture

This diagram describes the checked-in default-branch files, not a fully running application.

```mermaid
flowchart TD
  HTML["index.html"] -->|imports /src/main.js| MISSING["src/main.js is absent"]
  subgraph PRESENT["Files present but not wired by the missing entry point"]
    DATA["src/data.js<br/>illustrative opportunities and quests"]
    STATE["src/state.js<br/>localStorage helpers and demo seed data"]
    VIEWS["src/views modules<br/>view callback modules"]
  end
  STATE -. reads and writes browser localStorage .-> STORAGE[(Browser localStorage)]
  VIEWS -. expect globalThis.appView callbacks .-> GLOBAL["No registration found in current tree"]
  SUPABASE["Supabase SDK declared in package.json"] -. no client/schema integration verified .-> NONE["No configured backend in current tree"]
```

## Observed boundaries

- `index.html` points to `/src/main.js`; that file is not present on the default branch.
- `src/state.js` contains local-storage helpers and sample data. The current checked-in tree does not demonstrate a complete startup path that uses them.
- View modules delegate to global callbacks, but the code that defines those callbacks is not present in the tree.
- `@supabase/supabase-js` and example Vite environment-variable names do not establish an integrated backend. No schema, seed SQL, API, or verified database persistence is present.

Restore the entry point and trace the startup/data flow before revising this diagram to show a working runtime architecture.
