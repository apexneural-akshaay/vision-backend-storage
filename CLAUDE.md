# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

From the repo root (uses Turbo, targets the `platform` app):

```bash
pnpm install          # install all workspace deps
pnpm dev              # start Vite dev server on http://localhost:5176
pnpm build            # TypeScript check + Vite production build
pnpm lint             # tsc --noEmit across workspace
```

From `apps/platform/` directly:

```bash
pnpm dev              # same Vite server
pnpm preview          # preview production build locally
```

There are no test files; the project has no test runner configured.

## Architecture Overview

This is a **pnpm + Turbo monorepo** with one active frontend app and three shared packages.

```
apps/platform/     ← Main React/Vite dashboard (all pages)
packages/auth/     ← @vision/auth: Role enum, permissions, RoleGuard, useAuthStore
packages/types/    ← @vision/types: shared TypeScript types
packages/ui/       ← @vision/ui: shared component library
```

Packages are resolved via Vite path aliases (not built to dist): `@vision/auth` → `../../packages/auth/src`, same pattern for `@vision/types` and `@vision/ui`. The `@` alias maps to `apps/platform/src`.

### Two Separate App Shells

The router (`apps/platform/src/app/router.tsx`) hosts **two completely separate app experiences** behind different auth systems:

| Shell | Routes | Auth | Roles |
|---|---|---|---|
| **Platform App** | `/`, `/training/*`, `/client-deployments/*`, `/model-zoo/*`, `/pipeline-builder/*`, `/devices/*`, `/ops/*`, `/settings` | `ProtectedRoute` → `@vision/auth` Zustand store + sessionStorage | `SuperAdmin`, `Admin`, `Operator`, `Viewer` |
| **User App** | `/app/*`, `/login`, `/app/signup`, `/app/onboarding` | `UserProtectedRoute` → `user-auth.store.ts` + `vp_auth_v2` localStorage | `Owner`, `RegionManager`, `StoreManager`, `Monitor` |

The Platform App uses `PlatformLayout` (sidebar from `nav.config.ts`). The User App uses `AppShell` with `UserSidebar` and `UserTopbar`.

### Auth Systems

**Platform RBAC** (`packages/auth/`): `Role` enum (`SuperAdmin | Admin | Operator | Viewer`), permission matrix in `roles.ts`, `RoleGuard` component wraps route subtrees, `useAuthStore` / `useRole` hooks. Login via `/admin`.

**User Auth** (`stores/user-auth.store.ts`): separate Zustand store persisted as `vp_auth_v2`. Demo accounts with hardcoded credentials (email `demo.owner@vision.ai`, etc., password `demo1234`). Roles: `Owner | RegionManager | StoreManager | Monitor`. Login via `/login`.

### State Management

All state is Zustand. Many stores use `persist` middleware to `localStorage`:

- `ui.store.ts` → `platform-ui`: theme, sidebar state, language, timezone, date/time/number formats
- `user-auth.store.ts` → `vp_auth_v2`: authenticated user + org
- `features/pipeline-builder/stores/assets.store.ts` → `vision-pipeline-assets`: pipeline builder Models/Tasks/Datasets/Metrics (versioned, with migrations)

Global providers (`app/providers.tsx`): `ErrorBoundary` → `QueryClientProvider` (TanStack Query, staleTime 60s) → `Toaster`.

### Feature Structure

Each feature lives under `apps/platform/src/features/<feature>/` and typically has:
- `pages/` — top-level route components
- `components/` — feature-local UI
- `hooks/` — feature-local hooks
- `stores/` — feature-local Zustand stores (if any)
- `data/` — mock data and static definitions
- `types/` — feature-local types

### i18n

Initialized in `lib/i18n.ts`. All 14 locale JSON files are bundled at build time (no lazy loading). Each locale has namespaces: `nav`, `settings`, `common`, `home`, `prefs`, `platform`. Language changes call `i18n.changeLanguage()` immediately via `useUIStore.setLanguage`; Arabic triggers `document.documentElement.dir = 'rtl'`. The stored language is reapplied before first render in the Sidebar boot-restore block.

When adding UI text, add the key to all 14 locale files under `apps/platform/src/locales/`.

### Nav Config

`apps/platform/src/data/nav.config.ts` drives the Platform sidebar. Each `NavSection` and `NavItem` carries `roles: Role[]` to control visibility and `i18nKey` for translation. Changes to navigation must be reflected here.

### No Backend

All data is mocked. Axios is installed but unused. There are no API calls — data comes from mock files in `src/data/mock/` and feature-level `data/` directories.
