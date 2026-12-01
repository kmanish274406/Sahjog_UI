---
name: sahjog-ui
description: Use when implementing or reviewing the Sahjog React and TypeScript web console, including routes, API access, permissions, forms, and UI tests.
---

# Sahjog Web Console

Use this skill for work in `SahjogUI/`. Before editing, read the workspace `README.md` and `SahjogUI/CLAUDE.md`; read the API guide too when a change depends on server behavior or contracts.

## Data and API patterns

- Treat the API as the source of truth. Use `src/api/http.ts` through the methods in `src/api/index.ts`; never add screen-level `fetch` calls.
- The API returns `{ success, message, data }`. The shared HTTP layer unwraps it and raises `ApiError`; preserve its error behavior.
- Mirror API DTO shapes in `src/api/types.ts` when needed. Keep those shapes aligned with `SahjogApi.Application/DTOs/Dtos.cs`.
- Use existing feature folders, shared components, query hooks, and design tokens before creating abstractions or controls.
- Use `useApiMutation` for writes. `meta.success` controls the success toast; `meta.inline` means the form presents its own error. Successful mutations refresh queries through the established query layer, so do not add manual invalidation.
- Catalogue query keys must include the business/tenant context. Server-provided `MenuItems`, `LookupItems`, and `ContentItems` are the source for navigation, common labels, and user-facing catalogue text.

## Routes, permissions, and roles

- Register pages in `src/app/router/router.tsx`. Sidebar entries come from the API's `MenuItems`; icon names are mapped in `src/config/icons.ts`.
- Gate protected UI actions with `<Can permission={PERMISSIONS.*}>` or `usePermission()`, and keep `src/config/permissions.ts` IDs in sync with the API's access catalog and controller checks. UI gating is not a substitute for API authorization.
- The platform owner uses `/api/platform` endpoints without tenant context. Do not send tenant API requests for `super_admin`.
- Distinguish feature switches from access grants: both may be required, and neither should be used to imply the other.

## Dates, mutations, and styling

- Booking days are timezone-free calendar dates. Use `toIsoDay` when sending them and `formatDate` when displaying them.
- API moments are UTC timestamps without a trailing `Z`; use `formatDateTime` or `formatRelativeTime`.
- Do not call impure functions such as `Date.now()` during render; compute a stable value once, for example with a lazy `useState` initializer.
- Follow the repository's Prettier style: no semicolons, single quotes, and 100-character line width. Keep component styles in adjacent CSS Modules, use design tokens in `styles/tokens.css`, and reuse `components/ui`.

## Verification

Run commands from `SahjogUI/`:

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run format:check
```

For a focused test, run `npx vitest run src/path/to/file.test.ts`. Default tests are mocked and do not require a running API. The opt-in API integration test writes development data; only run it against a development API:

```bash
VITE_API_URL=http://localhost:5191 VITE_TEST_API=1 npx vitest run src/api/api.integration.test.ts
```
