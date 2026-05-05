# API Requirements vs Built — Status Report

Cross-walk of every endpoint listed in `api-requirements.md` against the live backend.

- ✅ **Done** — endpoint exists and works as spec'd
- ⚠️ **Done with differences** — endpoint exists, path/shape differs (column says whether it matters)
- ❌ **Missing** — not built
- 🚫 **Skipped on purpose** — per project decision (see notes)

**Total live backend endpoints:** 96
**Spec endpoints:** 94
**Spec covered:** 42 directly + ~10 functionally → **52/94**
**Bonus endpoints not in spec:** ~54 (telemetry, audit, plans, RTSP single-camera, etc.)

---

## 1. Platform Admin — Client Accounts (11 endpoints)

| # | Spec endpoint | Status | Name/path mismatch — does it matter? |
|---|---|---|---|
| 1.1 | `GET /platform/orgs` | ✅ Done | Path matches. Some response fields missing (`industry`, `region`, `branch_count`, `mac_count`, `online_percent`, `contact_email`) — **doesn't matter for now**, frontend doesn't use them |
| 1.2 | `GET /platform/orgs/:id` | ✅ Done | Same field gaps — **doesn't matter for now** |
| 1.3 | `GET /platform/orgs/:id/stats` | ✅ Done | Path matches. Different field names but equivalent data |
| 1.4 | `GET /platform/orgs/:id/branches` | ✅ Done | Path matches |
| 1.5 | `GET /platform/orgs/:id/users` | ✅ Done | Path matches |
| 1.6 | `GET /platform/orgs/:id/plan` | ✅ Done | Pricing comes from `.env` (PLAN_PRICE_*) instead of DB |
| 1.7 | `PATCH /platform/orgs/:id/plan` | ✅ Done | Path matches |
| 1.8 | `GET /platform/branches/:id/macs` | ❌ **Missing** | We assume 1 Mac per branch — see "About Section 3.1" below |
| 1.9 | `GET /platform/events` | ✅ Done | Paginated, with filters |
| 1.10 | `GET /platform/macs/:id/telemetry` | ❌ **Missing** | Telemetry data is stored on `mac_agents` row but no GET endpoint to read it |
| 1.11 | `GET /platform/macs/:id/cameras` | ❌ **Missing** | Need to add for super_admin view |

**Done: 8/11** — gaps are 3 Mac-fleet view endpoints

---

## 2.1 Org Portal — Branches (2 endpoints)

| # | Spec endpoint | Status | Name/path mismatch — does it matter? |
|---|---|---|---|
| List | `GET /org/branches` | ✅ Done | Match |
| Create | `POST /org/branches` | ✅ Done | Match |

**Bonus added (not in spec):** `GET /org/branches/:id`, `PATCH /org/branches/:id`

**Done: 2/2** ✅

---

## 2.2 Org Portal — Org Users (5 endpoints)

| # | Spec endpoint | Status | Name/path mismatch — does it matter? |
|---|---|---|---|
| List | `GET /org/users` | ✅ Done | Match |
| Invite | `POST /org/users` | ✅ Done | Match |
| Update | `PATCH /org/users/:id` | ❌ **Missing** | No way to edit user name/role — only disable/enable. **Matters** if you need role changes after creation |
| Disable | `PATCH /org/users/:id/disable` | ✅ Done | Match |
| Enable | `PATCH /org/users/:id/enable` | ✅ Done | Match |

**Done: 4/5** — missing user-edit

---

## 2.3 Org Portal — Branch Users (5 endpoints)

| # | Spec endpoint | Status | Name/path mismatch — does it matter? |
|---|---|---|---|
| List | `GET /org/users/branch-users` | ⚠️ Path differs | Ours is `GET /org/users/branch`. **Doesn't matter** — frontend uses our path |
| Create | `POST /org/users/branch-user` | ✅ Done | Match |
| Update assignments | `PATCH /org/users/branch/:id/assignments` | ✅ Done | Match |
| Disable | `PATCH /org/users/branch/:id/disable` | ✅ Done | Match |
| Enable | `PATCH /org/users/branch/:id/enable` | ✅ Done | Match |

**Done: 5/5** ✅ (one path naming difference, no functional impact)

---

## 2.4 Org Portal — Models (3 endpoints)

| # | Spec endpoint | Status | Name/path mismatch — does it matter? |
|---|---|---|---|
| List | `GET /org/models` | ✅ Done | Match |
| Add | `POST /org/models` | ⚠️ Different shape | Spec uses `model_zoo_id` (catalog reference). We accept `.pt` + `.py` file uploads directly. **Better than spec** — more flexible |
| Remove | `DELETE /org/models/:id` | ✅ Done | Match |

**Bonus added:** `PATCH /org/models/:id/webhook`

**Done: 3/3** ✅ (different upload pattern, intentionally improved)

---

## 2.5 Org Portal — Events (1 endpoint)

| # | Spec endpoint | Status | Notes |
|---|---|---|---|
| List | `GET /org/events` | ✅ Done | Paginated with filters |

**Bonus added:** `GET /org/events/:id/image-url`

**Done: 1/1** ✅

---

## 3.1 Branch — MAC Devices (6 endpoints)

> **About Section 3.1 — what these endpoints are for**
>
> The spec assumes a branch could have **multiple Mac Minis** (e.g. one per floor).
> These endpoints are for **viewing** Macs from the dashboard, not connecting them.
>
> Macs connect automatically once you bake the token into `config.json` — no
> "pairing" UI exists in our flow.
>
> **Our blueprint enforces 1 Mac per branch** (`UNIQUE` constraint on
> `mac_agents.branch_id`), so we built simpler endpoints. If you ever need
> multiple Macs per branch, we'd drop the constraint and build the list endpoints.

| # | Spec endpoint | Status | Name/path mismatch — does it matter? |
|---|---|---|---|
| List | `GET /branch/macs` | ⚠️ Different design | Ours is `GET /branch/mac-agent/status` (returns the **single** Mac for that branch). **Doesn't matter** unless you need multiple Macs per branch |
| Get one | `GET /branch/macs/:id` | ❌ **Missing** | Same — single-Mac model means no per-id lookup needed |
| Pair | `POST /branch/macs` | 🚫 Skipped on purpose | Pairing happens via super-admin "Issue Mac Token" → token pre-baked in Mac's config.json. Branch-side pairing UI not in our flow |
| Update | `PATCH /branch/macs/:id` | ❌ **Missing** | Only `display_name` change — minor |
| Unpair | `DELETE /branch/macs/:id` | ⚠️ Covered differently | Use **Regenerate Mac Token** from super-admin instead — old Mac stops working immediately |
| Telemetry | `GET /branch/macs/:id/telemetry` | ❌ **Missing** | Data stored, no endpoint to read it |

**Done: 1/6 directly, 2/6 functionally** — design decision (1 Mac per branch)

---

## 3.2 Branch — Cameras (6 endpoints)

| # | Spec endpoint | Status | Name/path mismatch — does it matter? |
|---|---|---|---|
| List | `GET /branch/cameras` | ⚠️ Path differs | Ours is `GET /branch/devices/:deviceId/cameras` (grouped by parent device). **Could matter** if you want a flat view across all devices — frontend currently iterates devices |
| Get one | `GET /branch/cameras/:id` | ❌ **Missing** | No detail endpoint |
| Add | `POST /branch/cameras` | ✅ Done | Match |
| Update | `PATCH /branch/cameras/:id` | ✅ Done | Match |
| Remove | `DELETE /branch/cameras/:id` | ✅ Done | Match |
| Heartbeat | `POST /branch/cameras/:id/heartbeat` | ⚠️ Covered differently | We use `POST /agent/device-status` (per-device, not per-camera). **Doesn't matter** — same effect |

**Done: 3/6 directly, 5/6 functionally**

---

## 3.3 Branch — Zones (4 endpoints)

| # | Spec endpoint | Status |
|---|---|---|
| All 4 zone endpoints | 🚫 Skipped on purpose | Per your decision — zones are "case-by-case custom inference work" (custom model upload), not a dashboard feature |

**Done: 0/4** (intentionally skipped)

---

## 3.4 Branch — Model Deployments (5 endpoints)

| # | Spec endpoint | Status | Name/path mismatch — does it matter? |
|---|---|---|---|
| List | `GET /branch/macs/:mac_id/deployments` | ⚠️ Path differs | Ours is `GET /branch/deployments` (flat list). **Doesn't matter** — single Mac per branch means nesting is redundant |
| Deploy | `POST /branch/macs/:mac_id/deployments` | ⚠️ Path differs | Ours is `POST /branch/deployments`. **Same as above** |
| Toggle on/off | `PATCH .../:deployment_id` (with `enabled: bool`) | ⚠️ Different verb | Ours is `PATCH /branch/deployments/:id/stop`. We don't have a "pause then resume" — only stop. **Doesn't matter for MVP** |
| Reorder priorities | `PUT .../order` | ❌ **Missing** | We don't track deployment priority. **Doesn't matter unless** you run multiple models on the same camera (we currently block that) |
| Remove | `DELETE .../:deployment_id` | ❌ **Missing** | Stop is soft-delete; no hard delete. **Doesn't matter** — stopped deployments are filtered out of UI anyway |

**Done: 3/5 functionally**

---

## 3.5 Branch — Alerts (5 endpoints)

| # | Spec endpoint | Status |
|---|---|---|
| List | `GET /branch/alerts` | ✅ Done |
| Acknowledge | `PATCH /branch/alerts/:id/acknowledge` | ✅ Done |
| Resolve | `PATCH /branch/alerts/:id/resolve` | ✅ Done |
| Bulk ack | `POST /branch/alerts/bulk-acknowledge` | ✅ Done |
| Bulk resolve | `POST /branch/alerts/bulk-resolve` | ✅ Done |

**Done: 5/5** ✅

---

## 3.6 Branch — Vision Events (2 endpoints)

| # | Spec endpoint | Status |
|---|---|---|
| List | `GET /branch/events` | ✅ Done |
| Feedback | `PATCH /branch/events/:id/feedback` | ✅ Done |

**Bonus added:** `GET /branch/events/:id/image-url` (presigned snapshot URL)

**Done: 2/2** ✅

---

## 3.7 Branch — Incidents (7 endpoints)

| # | Spec endpoint | Status |
|---|---|---|
| All 7 incident endpoints | 🚫 Skipped on purpose | Per your decision — incident case-management not built |

**Done: 0/7** (intentionally skipped)

---

## 4.1 Settings — Profile (3 endpoints)

| # | Spec endpoint | Status |
|---|---|---|
| Get me | `GET /auth/me` | ✅ Done |
| Update me | `PATCH /auth/me` | ✅ Done |
| Change password | `POST /auth/change-password` | ✅ Done |

**Bonus added:** `POST /auth/forgot-password`

**Done: 3/3** ✅

---

## 4.2 Settings — Notification Channels (2 endpoints)

🚫 **Skipped on purpose** — per your decision (WhatsApp/email/push routing not built)

**Done: 0/2**

---

## 4.3 Settings — Alert Routing (4 endpoints)

🚫 **Skipped on purpose** — per your decision (routing rules not built)

**Done: 0/4**

---

## 4.4 Settings — Alert SLA (2 endpoints)

🚫 **Skipped on purpose** — per your decision

**Done: 0/2**

---

## 4.5 Settings — On-Call Schedule (4 endpoints)

🚫 **Skipped on purpose** — per your decision

**Done: 0/4**

---

## 4.6 Settings — API Keys (3 endpoints)

🚫 **Skipped on purpose** — per your decision (programmatic API access not needed yet)

**Done: 0/3**

---

## 4.7 Settings — Webhooks (4 endpoints)

| # | Spec endpoint | Status | Name/path mismatch — does it matter? |
|---|---|---|---|
| All 4 webhook endpoints | ⚠️ Different design | We have **per-model** webhook (`PATCH /platform/models/:id/webhook` and `PATCH /org/models/:id/webhook`) instead of org-level webhook subscriptions. **Doesn't matter** for current customers — fires the same way |

**Done: 0/4 directly, 2/4 functionally** (different mental model)

---

## 4.8 Settings — Data Retention (2 endpoints)

| # | Spec endpoint | Status | Name/path mismatch — does it matter? |
|---|---|---|---|
| Get | `GET /settings/retention` | ❌ **Missing** | Retention runs but no UI control |
| Update | `PATCH /settings/retention` | ❌ **Missing** | Controlled via `RETENTION_DAYS` env. **Matters** if you want per-org retention via UI |

**Done: 0/2** (functionally implemented via env, no UI control)

---

## 4.9 Settings — Audit Log (1 endpoint)

| # | Spec endpoint | Status |
|---|---|---|
| List | `GET /settings/audit-log` | ✅ Done | Paginated, scoped by user_type |

**Done: 1/1** ✅

---

## 4.10 Settings — Saved Views (3 endpoints)

🚫 **Skipped on purpose** — per your decision

**Done: 0/3**

---

## 4.11 Settings — White Label (2 endpoints)

| # | Spec endpoint | Status |
|---|---|---|
| Get | `GET /settings/white-label` | ✅ Done | Plan-gated (basic plan = read-only) |
| Update | `PATCH /settings/white-label` | ✅ Done | Plan-gated (advanced/custom only) |

**Bonus added:** `POST /settings/white-label/favicon`

**Done: 2/2** ✅

---

## 📈 Final Scorecard

| Section | Built / Spec | Status |
|---|---|---|
| 1. Platform Admin | 8/11 | ⚠️ 3 Mac-fleet view endpoints missing |
| 2.1 Org · Branches | 2/2 | ✅ Done |
| 2.2 Org · Org Users | 4/5 | ⚠️ Missing user-edit |
| 2.3 Org · Branch Users | 5/5 | ✅ Done (path naming differs, doesn't matter) |
| 2.4 Org · Models | 3/3 | ✅ Done (better upload pattern) |
| 2.5 Org · Events | 1/1 | ✅ Done |
| 3.1 Branch · Macs | 1/6 (2 functional) | ⚠️ 1-Mac-per-branch design |
| 3.2 Branch · Cameras | 3/6 (5 functional) | ⚠️ |
| 3.3 Branch · Zones | 0/4 | 🚫 Skipped on purpose |
| 3.4 Branch · Deployments | 3/5 | ⚠️ Flat structure |
| 3.5 Branch · Alerts | 5/5 | ✅ Done |
| 3.6 Branch · Events | 2/2 | ✅ Done |
| 3.7 Branch · Incidents | 0/7 | 🚫 Skipped on purpose |
| 4.1 Settings · Profile | 3/3 | ✅ Done |
| 4.2 Settings · Notifications | 0/2 | 🚫 Skipped |
| 4.3 Settings · Alert Routing | 0/4 | 🚫 Skipped |
| 4.4 Settings · Alert SLA | 0/2 | 🚫 Skipped |
| 4.5 Settings · On-Call | 0/4 | 🚫 Skipped |
| 4.6 Settings · API Keys | 0/3 | 🚫 Skipped |
| 4.7 Settings · Webhooks | 0/4 (2 functional) | ⚠️ Different design (per-model) |
| 4.8 Settings · Retention | 0/2 (functional) | ⚠️ Env-driven, no UI |
| 4.9 Settings · Audit Log | 1/1 | ✅ Done |
| 4.10 Settings · Saved Views | 0/3 | 🚫 Skipped |
| 4.11 Settings · White Label | 2/2 (+1 bonus) | ✅ Done |

**Spec coverage: 42/94 directly + ~10 functionally = ~52/94**
**Total live endpoints: 96** (54 are bonus features beyond spec)

---

## 🟢 What's solidly working (the core product)

| Feature | Status |
|---|---|
| Auth (login, forgot/change/reset password, /auth/me) | ✅ |
| Org + first admin creation in one step | ✅ |
| Branch approval + Mac token generate/regenerate | ✅ |
| Mac agent flow (register → heartbeat → telemetry → discover → jobs → events/alerts) | ✅ |
| RTSP single-camera + NVR auto-discovery | ✅ |
| Model upload (.pt + .py) with plan_tier gating | ✅ |
| Deployment lifecycle | ✅ |
| Events with feedback (thumbs) | ✅ |
| Alerts with acknowledge/resolve/bulk | ✅ |
| Webhooks (per-model) with retry | ✅ |
| Heartbeat sweeper + retention sweeper | ✅ |
| Audit log of every mutation | ✅ |
| White-label theming (advanced/custom plans) | ✅ |
| Plans with env-driven pricing | ✅ |
| Org / branch / platform stats | ✅ |

---

## 🔴 Top 5 missing endpoints worth adding (~30 min each)

If you want to close the spec gaps that *actually matter*:

1. **`PATCH /org/users/:id`** — edit org user name/role (only disable/enable exists)
2. **`GET /platform/branches/:id/macs`** — list Macs at a branch (super-admin view)
3. **`GET /platform/macs/:id/telemetry`** + **`GET /branch/macs/:id/telemetry`** — read live CPU/memory values (data already stored)
4. **`GET /platform/macs/:id/cameras`** — list cameras under a Mac (super-admin view)
5. **`GET /branch/cameras`** + **`GET /branch/cameras/:id`** — flat camera list/detail (currently only nested under device)

All 5 read from existing tables — no schema changes needed.

---

## 🚫 Intentionally skipped (per your direction)

These won't be built unless you change scope:

- **Zones** (4 endpoints) — case-by-case custom inference work, not dashboard feature
- **Incidents** (7 endpoints) — case management workflow not needed
- **Notifications** (2) — WhatsApp/email/push routing
- **Alert Routing** (4) — routing rules
- **Alert SLA** (2) — escalation tiers
- **On-Call** (4) — shift schedule
- **API Keys** (3) — programmatic access
- **Saved Views** (3) — per-page filter presets

Total intentionally skipped: **29 endpoints**

---

## 🎯 What this means in practice

The platform is **fully functional for the end-to-end pipeline** described in `WORKING.md`. The spec gaps are either:

1. **Intentional design choices** (1 Mac per branch, flat deployment lists, env-driven retention)
2. **Skipped premium features** (zones, incidents, notifications, on-call) — buildable later if you scope them in
3. **Five small gaps worth filling** (listed above) — quick wins for spec parity

**Frontend wires to our paths**, not the spec's, so path naming differences don't break anything.
