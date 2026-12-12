@AGENTS.md

# nadav-crm

Personal CRM, Hebrew RTL only. Product and design decisions live in `docs/design.md`: read it before changing a screen, and add a row to its decision log when a decision changes.

- Pure logic in `src/lib/crm/` with Vitest tests next to it; UI in `src/components/crm/`.
- Every table has RLS by `owner_id`. Only `/api/leads` uses the secret key.
- Inline LTR content (phones, emails, dates, `TEEP`) goes in `dir="ltr"`.
- Before committing: `npm test && npm run lint && npm run build`.
