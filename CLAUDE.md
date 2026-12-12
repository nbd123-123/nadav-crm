@AGENTS.md

# nadav-crm

Personal CRM, Hebrew RTL only. Product and design decisions live in `docs/design.md`: read it before changing a screen, and add a row to its decision log when a decision changes.

- Static site (`output: "export"`) on GitHub Pages: no server code, no route handlers, no proxy.
- Data: one JSON file in the private repo `nadav-crm-data`, read and written in the browser (`src/lib/github/repo-file.ts`). Every change is a pure op in `src/lib/crm/store.ts` so it can be re-applied after a conflict.
- Pure logic in `src/lib/` with Vitest tests next to it; UI in `src/components/crm/`.
- Inline LTR content (phones, emails, dates, `TEEP`) goes in `dir="ltr"`.
- Before committing: `npm test && npm run lint && npm run build`.
