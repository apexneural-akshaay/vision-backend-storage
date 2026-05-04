# Authentication & RBAC

Phase 1 wires the frontend to the real backend for multi-tenant authentication and authorization. No mock accounts. No demo logins.

---

## 1. Architecture

```
┌─────────────────┐     POST /platform/auth/login      ┌─────────────────┐
│  /admin         │ ─────────────────────────────────▶ │                 │
│  (platform)     │                                    │   Cloud         │
└─────────────────┘                                    │   Backend       │
                                                       │                 │
┌─────────────────┐     POST /org/auth/login           │   (NestJS)      │
│  /login         │ ─────────────────────────────────▶ │                 │
│  (customer)     │     POST /branch/auth/login        │  - bcrypt       │
│                 │     (auto-fallback)                │  - JWT          │
└─────────────────┘ ─────────────────────────────────▶ │  - RLS          │
                                                       └─────────────────┘
```

A successful login returns:
```json
{
  "access_token": "<jwt>",
  "user": {
    "id": "...", "name": "...", "email": "...", "role": "<backend_role>",
    "org_id": "...",   // org + branch users only
    "branch_id": "..." // branch users only
  }
}
```

The frontend stores `{ token, user }` in a single Zustand store
(`useSessionStore`) backed by `sessionStorage` under the key `vision_session`.

---

## 2. Role Matrix

The backend is the source of truth for roles.

| user_type | role            | Created by             | Sees                                        | Login route |
|-----------|-----------------|------------------------|---------------------------------------------|-------------|
| platform  | `super_admin`   | Direct DB insert       | Everything (BYPASSRLS)                      | `/admin`    |
| platform  | `admin`         | super_admin            | All orgs/branches read-only + manage models | `/admin`    |
| platform  | `viewer`        | super_admin            | Read-only across all data                   | `/admin`    |
| org       | `org_admin`     | super_admin            | Their org only (via RLS)                    | `/login`    |
| org       | `org_viewer`    | org_admin              | Their org, read-only                        | `/login`    |
| branch    | `branch_admin`  | org_admin              | Their branch only                           | `/login`    |
| branch    | `branch_viewer` | org_admin              | Their branch, read-only                     | `/login`    |

**Tenant isolation** is enforced at *two* layers:

1. **PostgreSQL RLS** — every org/branch query runs with
   `SET LOCAL app.current_org_id = '<jwt.org_id>'`, so even an over-broad query
   only returns rows for the caller's tenant.
2. **Frontend route guards** — `ProtectedRoute` checks `user_type`,
   `RoleGuard` checks `role` and `user_type`. Mismatches redirect to
   `/unauthorized` and never render the protected content.

---

## 3. Frontend session store

Use these hooks (from `@vision/auth`):

```ts
import {
  useSessionStore,    // full store
  useSession,         // current Session | null
  useUser,            // current user | null
  useUserType,        // 'platform' | 'org' | 'branch' | null
  useRole,            // backend role string | null
  useIsAuthenticated, // boolean
  getToken,           // read token outside React
} from '@vision/auth';
```

**Login**:
```ts
const login = useSessionStore.getState().loginPlatform;
const r = await login(email, password);
if (r.ok) navigate(defaultRouteFor(r.session!.user.role));
```

**Logout**:
```ts
useSessionStore.getState().logout();
navigate('/login'); // or /admin for platform users
```

The legacy customer auth store (`stores/user-auth.store.ts`) is a thin
read-only adapter on top of the unified store — kept only so existing
customer pages compile without changes.

---

## 4. API client

`apps/platform/src/lib/api.ts` exports an Axios instance that:

- Reads `VITE_API_URL` for the base URL (defaults to `http://localhost:3001`).
- Attaches `Authorization: Bearer <token>` to every outgoing request from the session store.
- Auto-logs out on `401` and redirects to the appropriate login page.

```ts
import { api, apiGet, apiPost } from '@/lib/api';

const branches = await apiGet<Branch[]>('/org/branches');
await apiPost('/branch/devices', { name, type, ip_address, ... });
```

---

## 5. Route Guards

Two reusable guards:

- **`ProtectedRoute`** (`@/components/auth/ProtectedRoute`) — guards the
  *platform* shell, requires `user_type === 'platform'`.
- **`UserProtectedRoute`** — guards the *customer* shell, allows `org`
  and `branch` user_types only.
- **`RoleGuard`** (`@vision/auth`) — most flexible, takes
  `allowed: AnyRole[]` and optional `userType`.

```tsx
<RoleGuard allowed={['super_admin', 'admin']} userType="platform">
  <PlatformOnlyPage />
</RoleGuard>
```

Any unauthorized hit lands on **`/unauthorized`** (real branded page) — never
just bounces back to login.

---

## 6. Environment variables

### Frontend (`apps/platform/.env`)
```
VITE_API_URL=http://localhost:3001
```

### Backend (`apps/backend/.env`)
```
DATABASE_URL=postgresql://user:pass@host:5432/visionai_db
JWT_SECRET=<random 64-byte hex>
ENCRYPTION_KEY=<random 32-byte hex>

AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=ap-south-2
S3_BUCKET=visionai-platform

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASSWORD=...
SMTP_FROM=...

PORT=3001
```

No credentials are hardcoded in source code.

---

## 7. Running locally

```bash
# Install (root)
pnpm install

# Terminal 1 — backend (port 3001)
pnpm --filter backend dev

# Terminal 2 — frontend (port 5176)
pnpm --filter platform dev
```

Then:

- Platform login → http://localhost:5176/admin
- Customer login → http://localhost:5176/login

---

## 8. Tests

```bash
# Run the auth/RBAC test suite
pnpm --filter platform test

# Watch mode
pnpm --filter platform test:watch
```

The suite covers:

- `session.test.ts` — platform/org/branch login success + failure, org→branch fallback, logout clears state and storage.
- `role-guard.test.tsx` — `RoleGuard` redirects on missing session, role mismatch, user_type mismatch; integration test verifies `branch_admin` cannot reach a `super_admin/admin`-only route.
- `api-client.test.ts` — bearer attached when session exists, no header when logged out, 401 response triggers logout.

---

## 9. What changed (Phase 1 summary)

| Area | Before | After |
|---|---|---|
| Customer login | Mock store, demo accounts (`demo1234`) | Real `POST /org/auth/login` → fallback `/branch/auth/login` |
| Platform login | Mock PIN/role picker | Real `POST /platform/auth/login` |
| Auth store | Two stores (`@vision/auth` + `user-auth.store`) | One unified `useSessionStore`; legacy adapter on top |
| Roles | Mixed enum + UI labels | Backend roles are source of truth (`super_admin`, `org_admin`, …) |
| Logout | Cleared mock state | Clears `vision_session` + all legacy keys, redirects to correct login |
| Unauthorized | Redirected back to /login (silent) | Branded `/unauthorized` page with sign-out option |
| API calls | Hand-rolled fetches with no auth | Axios client with bearer + 401 auto-logout + env base URL |
| Tests | None | 14 unit/integration tests passing |

---

## 10. Known gaps (Phase 2)

- ~80 customer pages still use mock data. Auth/routing is wired; data wiring is not.
- The Mac Mini Python agent (`/agent/*` runtime) is unchanged in this phase.
- E2E tests (Playwright) not added — only unit + integration so far.
