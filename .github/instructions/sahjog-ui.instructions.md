---
description: "Apply Sahjog web-console conventions when editing React, TypeScript, or CSS files."
applyTo:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.css"
---

# Sahjog web console instructions

- Before changing UI behavior, read the workspace `../README.md` and this project’s `CLAUDE.md`. Consult the API project guide when a change depends on server behavior or contracts.
- Use `src/api/http.ts` through `src/api/index.ts` for server access; do not add screen-level `fetch` calls. Keep `src/api/types.ts` aligned with `SahjogApi.Application/DTOs/Dtos.cs`.
- Follow existing feature folders, shared components, and query hooks. Use `useApiMutation` for writes; honor `meta.success` and `meta.inline`, and do not manually invalidate queries after successful mutations.
- Register routes in `src/app/router/router.tsx`. Sidebar entries are server-driven. Keep `src/config/permissions.ts` in sync with API permission IDs and gate UI actions with the existing permission helpers; API authorization remains authoritative.
- The platform owner uses `/api/platform` without tenant context. Do not send tenant API requests for `super_admin`, and do not conflate feature switches with access grants.
- Booking days are timezone-free dates: use `toIsoDay` when sending and `formatDate` when displaying. API moments are UTC values without `Z`; use `formatDateTime` or `formatRelativeTime`.
- Read user-facing catalogue text, labels, and slots from server-backed content instead of hard-coding them. Do not call impure functions such as `Date.now()` during render.
- Follow Prettier conventions (no semicolons, single quotes, 100-character width), use adjacent CSS Modules and design tokens, and reuse `components/ui`.
- Verify with `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and `npm run format:check`. The opt-in API integration test writes data and must only target a development API.
- For phone, numeric, email, GSTIN, or PAN validation changes, reuse shared validators and follow `.github/instructions/validation.instructions.md`.
