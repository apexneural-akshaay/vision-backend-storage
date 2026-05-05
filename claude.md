# Vision AI Platform — Final Technical Blueprint

---

## 1. What This System Is

A multi-tenant Vision AI SaaS platform with two portals and one edge agent.

- **Platform Portal** — your internal dashboard to manage clients, models, and the platform
- **Org Portal** — client-facing dashboard for organizations to manage branches, cameras, deployments, and view events
- **Mac Mini Agent (Python Service)** — a background service running 24/7 at the client's office. Spawns one Worker subprocess per camera. Each Worker pulls its RTSP stream locally, runs AI inference, and pushes events to the cloud.

---

## 2. How Many Backends, Where They Run

**Total: 2 backends**

```
BACKEND 1 — Cloud Backend (NestJS / TypeScript)
  Runs on: your cloud server
  Handles:
    - Platform portal API     (/platform/...)
    - Org portal API          (/org/...)
    - Branch portal API       (/branch/...)
    - Mac Mini agent API      (/agent/...)
  Connected to: PostgreSQL (with RLS) + AWS S3

BACKEND 2 — Mac Mini Python Service (Python daemon)
  Runs on: Mac Mini at client's office (launchd, starts on boot)
  Handles:
    - Registering itself with cloud on first boot
    - Polling cloud every 10s for deployment jobs
    - Sending heartbeat every 30s
    - Spawning one Worker subprocess per active camera deployment
    - Each Worker runs inference on its RTSP stream independently
    - Pushing detection events + uploading screenshots directly to S3
  Connected to: Cloud Backend API + AWS S3 (direct presigned URL uploads)
```

```
┌──────────────────────────────────────────────────────────────┐
│                      YOUR CLOUD SERVER                        │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │              Backend — NestJS (TypeScript)             │  │
│  │  /platform/...  your team's dashboard                  │  │
│  │  /org/...       client org dashboard                   │  │
│  │  /branch/...    branch dashboard                       │  │
│  │  /agent/...     Mac Mini communicates here             │  │
│  └────────────────────────────────────────────────────────┘  │
│            │                         │                        │
│   ┌────────▼────────┐      ┌─────────▼──────┐               │
│   │   PostgreSQL     │      │      S3         │               │
│   │   + RLS enabled  │      │  models/        │               │
│   │                  │      │  snapshots/     │               │
│   │  BYPASSRLS →     │      │  logs/          │               │
│   │    super_admin   │      └────────────────┘               │
│   │  RLS →           │                                        │
│   │    per org tenant│                                        │
│   └─────────────────┘                                        │
└──────────────────────────────────────────────────────────────┘
                        ▲  ▲
                        │  │  HTTPS (internet)
                        │  │
┌───────────────────────┼──┼──────────────────────────────────┐
│  CLIENT OFFICE (LAN)  │  │                                   │
│                       │  │                                   │
│  ┌────────────────────▼──▼──────────────────────────────┐   │
│  │                Python Service (Mac Mini)              │   │
│  │                                                      │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │   │
│  │  │ Worker 1 │  │ Worker 2 │  │ Worker 3 │  ...      │   │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘           │   │
│  │       │ RTSP         │ RTSP         │ RTSP            │   │
│  └───────┼─────────────┼─────────────┼─────────────────┘   │
│          ▼             ▼             ▼                        │
│       Camera1       Camera2       Camera3 (NVR channels)     │
│                                                              │
│  All on same WiFi — Mac Mini accesses cameras via local IP   │
└──────────────────────────────────────────────────────────────┘
```

**Critical rule: Cloud NEVER calls Mac Mini. Mac Mini always initiates outbound calls only.**

---

## 3. Tech Stack

| Layer | Technology |
|---|---|
| Cloud Backend | NestJS (TypeScript) |
| Database | PostgreSQL with Row Level Security (RLS) |
| File Storage | AWS S3 |
| Mac Mini Agent | Python (launchd daemon on macOS) |
| Mac Mini Workers | Python subprocesses (one per camera deployment) |
| Platform Frontend | React (TypeScript) |
| Org Frontend | React (TypeScript) |
| Monorepo | Single repo — apps/backend + apps/frontend + apps/website |
| Shared Types | Shared TypeScript types between backend and frontend |
| Shared Python Env | Shared venv across all Mac Mini workers |
| Deployment | Terraform |
| Auth (humans) | JWT tokens |
| Auth (Mac Mini) | Pre-baked secret_token as Bearer token |
| Password hashing | bcrypt |
| Device password storage | AES-256 encryption (must decrypt to build RTSP URLs) |

---

## 4. Monorepo Structure

```
/
├── package.json                    # root monorepo config
├── apps/
│   ├── backend/                    # NestJS cloud backend
│   │   └── package.json
│   ├── frontend/                   # React (org + platform dashboards)
│   │   └── package.json
│   └── website/                    # marketing site (optional)
├── agent/                          # Python Mac Mini service (separate, not in JS monorepo)
│   ├── main.py
│   ├── config.json
│   ├── service_manager.py
│   ├── poller.py
│   ├── heartbeat.py
│   ├── worker.py                   # spawned per camera deployment
│   ├── event_pusher.py
│   └── models_cache/
└── shared-types/                   # TypeScript types shared between backend + frontend
    └── index.ts
```

---

## 5. PostgreSQL — Row Level Security (RLS)

RLS is a PostgreSQL feature that automatically filters rows based on who is querying.
This means even if your backend accidentally runs a query without a WHERE clause,
PostgreSQL itself will only return rows that belong to the current tenant.

```
super_admin  → BYPASSRLS → sees ALL rows across all orgs
org tenant   → RLS policy → sees ONLY rows where org_id = their org
```

**How it works in practice:**

```sql
-- Enable RLS on tenant tables
ALTER TABLE branches    ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices     ENABLE ROW LEVEL SECURITY;
ALTER TABLE cameras     ENABLE ROW LEVEL SECURITY;
ALTER TABLE deployments ENABLE ROW LEVEL SECURITY;
ALTER TABLE events      ENABLE ROW LEVEL SECURITY;

-- Policy: org users only see their own org's data
CREATE POLICY tenant_isolation ON branches
  USING (org_id = current_setting('app.current_org_id')::uuid);

-- Your backend sets this before every query:
SET app.current_org_id = '<org_uuid_from_jwt>';

-- super_admin role bypasses all RLS policies
-- Platform user DB role has BYPASSRLS privilege
```

This means:
- Org A can never accidentally see Org B's data
- Your platform super_admin sees everything
- Security enforced at DB level, not just application level

---

## 6. User Roles — Who Exists, How Created, What They Can Do

---

### PLATFORM SIDE (your team)

#### How super_admin is created
> Super admin is NEVER created through any UI or API.
> You create it directly in the database ONCE using a script.
> No signup page exists. Nobody outside can create a super_admin.
> Only an existing super_admin can create other platform users from the dashboard.

```sql
-- Run once manually on your database
INSERT INTO platform_users (name, email, password_hash, role)
VALUES ('Your Name', 'you@company.com', '<bcrypt_hash>', 'super_admin');
```

#### super_admin
- Created by: direct DB insert (you, one time only)
- Can create: admin and viewer platform users
- DB privilege: BYPASSRLS (sees all data across all orgs)
- Can do:
  - Create, edit, disable orgs
  - Create first org_admin account for each org
  - Approve or reject branch requests
  - Upload and manage platform models (visible to all orgs)
  - View all orgs, branches, devices, deployments, events
  - Generate Mac Mini secret tokens for approved branches
  - Manage all platform users

#### admin (platform)
- Created by: super_admin from platform dashboard
- Can do:
  - Upload and manage platform models
  - View all orgs, branches, events
  - Cannot create orgs or platform users
  - Cannot approve branches
  - Cannot generate Mac tokens

#### viewer (platform)
- Created by: super_admin from platform dashboard
- Can do:
  - Read-only access to everything on platform dashboard
  - Cannot create or modify anything

---

### ORG SIDE (client company)

#### org_admin
- Created by: super_admin when setting up the org
- First org_admin credentials emailed by you
- Can create: other org_admins, org_viewers, branch_admins, branch_viewers
- Can do:
  - View and manage all branches under their org
  - Create branch_users for any branch under their org
  - Upload and manage org-level models (visible to all branches in org)
  - View events across all their branches
  - Edit org profile (name, logo)
  - Cannot access other orgs
  - Cannot approve their own branches (your team does that)
  - Cannot upload platform models

#### org_viewer
- Created by: org_admin
- Can do:
  - View branches, deployments, events for their org (read-only)
  - Cannot create or modify anything

---

### BRANCH SIDE (branch staff)

#### branch_admin
- Created by: org_admin, scoped to exactly one branch
- Can do:
  - Add and manage devices (NVR/DVR) for their branch
  - Add and manage cameras under devices
  - Deploy models on cameras (picks from platform models + org models)
  - Stop active deployments
  - View events for their branch only
  - View Mac Mini agent status for their branch
  - Cannot access other branches
  - Cannot upload models

#### branch_viewer
- Created by: org_admin
- Can do:
  - View devices, cameras, deployments, events for their branch (read-only)
  - Cannot create or modify anything

---

### MAC MINI AGENT

- Not a human user — it is a service
- Authenticates using pre-baked secret_token (Bearer token on every request)
- Can only call /agent/... endpoints
- Cannot call platform, org, or branch APIs
- Endpoints it uses:
  - POST /agent/register — first boot registration
  - POST /agent/heartbeat — every 30s to update last_heartbeat
  - GET  /agent/jobs — every 10s to fetch running deployments
  - GET  /agent/presigned-url — get S3 presigned URL to upload screenshot directly
  - POST /agent/event — push detection event metadata (after screenshot already on S3)

---

## 7. Pipeline — How Deployments Work

A deployment is not just "run this model on this camera."
It is a **pipeline** — a structured config (JSON/YAML) that tells the Worker:
- Which RTSP stream to connect to
- Which model file to download (via presigned S3 URL)
- Which Python inference script to run
- What event types to detect and report

**Pipeline structure (sent from backend to Mac agent):**

```json
{
  "deployment_id": "uuid",
  "pipeline_id": "uuid",
  "rtsp_url": "rtsp://192.168.1.10:554/ch1",
  "model_presigned_url": "https://s3.amazonaws.com/bucket/models/yolov8.pt?X-Amz-...",
  "inference_script_presigned_url": "https://s3.amazonaws.com/bucket/scripts/person.py?X-Amz-...",
  "event_types": ["person_detected"],
  "config": {
    "confidence_threshold": 0.7,
    "frame_interval": 5
  }
}
```

**Pipeline deployment = python code + presigned S3 URL for model**
The Mac Mini never stores S3 credentials. It only gets short-lived presigned URLs from your backend.

---

## 8. Screenshot Upload Flow (Presigned URL)

The Mac Mini does NOT send screenshots through your backend.
It uploads directly to S3 using a presigned URL. This keeps your backend lean.

```
Worker detects event
      │
      ├── GET /agent/presigned-url
      │   { deployment_id, filename: "event_uuid.jpg" }
      │   ← returns { presigned_url, s3_key }
      │
      ├── PUT <presigned_url>   (direct upload to S3, bypasses backend)
      │
      └── POST /agent/event
          {
            deployment_id,
            event_type: "person_detected",
            image_s3_key: "snapshots/org_id/branch_id/2024-01-15/event_uuid.jpg",
            triggered_at: "2024-01-15T10:23:45Z",
            metadata: { confidence: 0.94, bounding_box: [x,y,w,h], pipeline_id }
          }
```

**Event = image + event_type + pipeline + metadata**

---

## 9. Complete Database Schema

```sql
-- ─────────────────────────────────────────
-- PLATFORM SIDE
-- ─────────────────────────────────────────

CREATE TABLE platform_users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  email           TEXT UNIQUE NOT NULL,
  password_hash   TEXT NOT NULL,
  role            TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'viewer')),
  is_active       BOOLEAN DEFAULT true,
  created_by      UUID REFERENCES platform_users(id),
  created_at      TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- ORG SIDE
-- ─────────────────────────────────────────

CREATE TABLE orgs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  slug            TEXT UNIQUE NOT NULL,
  logo_url        TEXT,
  org_code        TEXT UNIQUE NOT NULL,
  is_active       BOOLEAN DEFAULT true,
  created_by      UUID REFERENCES platform_users(id),
  created_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE org_users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES orgs(id),
  name            TEXT NOT NULL,
  email           TEXT UNIQUE NOT NULL,
  password_hash   TEXT NOT NULL,
  role            TEXT NOT NULL CHECK (role IN ('org_admin', 'org_viewer')),
  is_active       BOOLEAN DEFAULT true,
  created_by      UUID REFERENCES org_users(id),
  created_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE branches (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES orgs(id),
  name            TEXT NOT NULL,
  address         TEXT,
  timezone        TEXT DEFAULT 'UTC',
  status          TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  approved_by     UUID REFERENCES platform_users(id),
  approved_at     TIMESTAMP,
  created_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE branch_users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id       UUID NOT NULL REFERENCES branches(id),
  org_id          UUID NOT NULL REFERENCES orgs(id),
  name            TEXT NOT NULL,
  email           TEXT UNIQUE NOT NULL,
  password_hash   TEXT NOT NULL,
  role            TEXT NOT NULL CHECK (role IN ('branch_admin', 'branch_viewer')),
  is_active       BOOLEAN DEFAULT true,
  created_by      UUID REFERENCES org_users(id),
  created_at      TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- MAC MINI AGENT
-- ─────────────────────────────────────────

CREATE TABLE mac_agents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id       UUID NOT NULL UNIQUE REFERENCES branches(id),
  serial_number   TEXT UNIQUE NOT NULL,
  secret_token    TEXT NOT NULL,          -- bcrypt hashed
  ip_local        TEXT,                   -- LAN IP, updated on heartbeat
  os_version      TEXT,
  agent_version   TEXT,
  status          TEXT DEFAULT 'inactive' CHECK (status IN ('active','inactive','error')),
  last_heartbeat  TIMESTAMP,
  registered_at   TIMESTAMP,
  created_at      TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- DEVICES & CAMERAS
-- ─────────────────────────────────────────

CREATE TABLE devices (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id       UUID NOT NULL REFERENCES branches(id),
  device_id       TEXT UNIQUE NOT NULL,   -- 8-char hex
  name            TEXT NOT NULL,
  type            TEXT NOT NULL CHECK (type IN ('NVR','DVR','RTSP')),
  ip_address      TEXT NOT NULL,          -- local LAN IP
  port            INTEGER DEFAULT 554,
  username        TEXT,
  password_enc    TEXT,                   -- AES-256 encrypted, NOT hashed
  status          TEXT DEFAULT 'offline' CHECK (status IN ('online','offline')),
  last_seen       TIMESTAMP,
  created_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cameras (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id       UUID NOT NULL REFERENCES devices(id),
  name            TEXT NOT NULL,
  channel         INTEGER NOT NULL,       -- 1, 2, 3...
  rtsp_url        TEXT NOT NULL,
  resolution      TEXT,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- MODELS & PIPELINES
-- ─────────────────────────────────────────

CREATE TABLE models (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id                UUID REFERENCES orgs(id),   -- NULL = platform model
  name                  TEXT NOT NULL,
  version               TEXT NOT NULL,
  framework             TEXT DEFAULT 'YOLOv8',
  visibility            TEXT NOT NULL CHECK (visibility IN ('platform','org')),
  model_s3_path         TEXT NOT NULL,              -- .pt file
  inference_s3_path     TEXT NOT NULL,              -- inference .py script
  webhook_endpoint      TEXT,
  accuracy              FLOAT,
  is_deleted            BOOLEAN DEFAULT false,      -- soft delete
  created_at            TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- DEPLOYMENTS & EVENTS
-- ─────────────────────────────────────────

CREATE TABLE deployments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id       UUID NOT NULL REFERENCES branches(id),
  camera_id       UUID NOT NULL REFERENCES cameras(id),
  model_id        UUID NOT NULL REFERENCES models(id),
  mac_agent_id    UUID NOT NULL REFERENCES mac_agents(id),
  pipeline        JSONB NOT NULL,         -- full pipeline config sent to worker
  status          TEXT DEFAULT 'running' CHECK (status IN ('running','stopped','error')),
  started_at      TIMESTAMP DEFAULT NOW(),
  stopped_at      TIMESTAMP,
  created_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE events (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deployment_id   UUID NOT NULL REFERENCES deployments(id),
  camera_id       UUID NOT NULL REFERENCES cameras(id),
  branch_id       UUID NOT NULL REFERENCES branches(id),   -- denormalized
  org_id          UUID NOT NULL REFERENCES orgs(id),       -- denormalized
  event_type      TEXT NOT NULL,          -- "person_detected", "vehicle_detected" etc
  image_s3_key    TEXT,                   -- S3 key (uploaded directly by Mac Mini)
  metadata        JSONB,                  -- { confidence, bounding_box, pipeline_id }
  triggered_at    TIMESTAMP NOT NULL,
  created_at      TIMESTAMP DEFAULT NOW()
);
```

---

## 10. API Structure

### Platform API (`/platform/...`) — your team only
```
POST   /platform/auth/login
GET    /platform/orgs                        super_admin, admin, viewer
POST   /platform/orgs                        super_admin only
PATCH  /platform/orgs/:id                    super_admin only
PATCH  /platform/orgs/:id/disable            super_admin only
POST   /platform/orgs/:id/org-admin          super_admin only
GET    /platform/branches/pending            super_admin, admin, viewer
PATCH  /platform/branches/:id/approve        super_admin only
PATCH  /platform/branches/:id/reject         super_admin only
POST   /platform/branches/:id/mac-token      super_admin only
GET    /platform/models                      super_admin, admin, viewer
POST   /platform/models                      super_admin, admin
DELETE /platform/models/:id                  super_admin, admin
GET    /platform/events                      super_admin, admin, viewer
GET    /platform/users                       super_admin only
POST   /platform/users                       super_admin only
PATCH  /platform/users/:id/disable           super_admin only
```

### Org API (`/org/...`) — org users only
```
POST   /org/auth/login
GET    /org/profile                          org_admin, org_viewer
PATCH  /org/profile                          org_admin only
GET    /org/branches                         org_admin, org_viewer
POST   /org/branches                         org_admin only
GET    /org/users                            org_admin only
POST   /org/users                            org_admin only
PATCH  /org/users/:id/disable                org_admin only
GET    /org/models                           org_admin, org_viewer
POST   /org/models                           org_admin only
DELETE /org/models/:id                       org_admin only
GET    /org/events                           org_admin, org_viewer
GET    /org/events?branch_id=...             org_admin, org_viewer
```

### Branch API (`/branch/...`) — branch users only
```
POST   /branch/auth/login
GET    /branch/devices                       branch_admin, branch_viewer
POST   /branch/devices                       branch_admin only
GET    /branch/devices/:id/cameras           branch_admin, branch_viewer
POST   /branch/cameras                       branch_admin only
GET    /branch/models                        branch_admin, branch_viewer
POST   /branch/deployments                   branch_admin only
PATCH  /branch/deployments/:id/stop          branch_admin only
GET    /branch/deployments                   branch_admin, branch_viewer
GET    /branch/events                        branch_admin, branch_viewer
GET    /branch/mac-agent/status              branch_admin, branch_viewer
```

### Agent API (`/agent/...`) — Mac Mini only
```
POST   /agent/register                       first boot
POST   /agent/heartbeat                      every 30s
GET    /agent/jobs                           every 10s — returns pipeline configs
GET    /agent/presigned-url                  get S3 presigned URL for screenshot upload
POST   /agent/event                          push detection event metadata
```

---

## 11. Auth Flow

### Human users (platform, org, branch)
```
POST /xxx/auth/login  { email, password }
→ bcrypt verify password
→ returns JWT (expires 24h)
→ JWT payload: { user_id, role, org_id, branch_id, user_type }
→ all requests: Authorization: Bearer <jwt>
→ backend sets app.current_org_id in PG session for RLS
```

### Mac Mini agent
```
No login. secret_token pre-baked in config.json.
Every request: Authorization: Bearer <secret_token>
Backend looks up mac_agents by token hash → gets mac_agent_id + branch_id + org_id
```

---

## 12. End-to-End Flow

### Step 1 — First super_admin (one time)
```
Run SQL directly on your DB:
INSERT INTO platform_users (name, email, password_hash, role)
VALUES ('Admin', 'you@co.com', bcrypt('password'), 'super_admin');
No UI. No signup. Direct DB only.
```

### Step 2 — Create Org (super_admin)
```
Super admin → platform dashboard → create org
→ orgs row created
→ create first org_admin user (name + email)
→ temp password emailed to org_admin
```

### Step 3 — Create Branch (org_admin)
```
Org admin → org portal → create branch
→ branches row: status = pending
→ super_admin approves it → status = approved
```

### Step 4 — Mac Mini Prep (your team)
```
Super admin → platform dashboard → branch → Generate Mac Token
→ mac_agents row created: status=inactive, secret_token hashed

You configure Mac Mini before shipping:
1. Install Python agent code
2. Set up launchd plist (auto-start on boot)
3. Write config.json:
   {
     "server_url": "https://api.yourplatform.com",
     "secret_token": "<plain token>",
     "branch_id": "<uuid>",
     "mac_serial": "<hardware serial>"
   }
4. Ship to client
```

### Step 5 — Mac Mini First Boot (automatic)
```
Client plugs in Mac Mini → boots
→ launchd starts Python Service automatically
→ POST /agent/register { secret_token, branch_id, mac_serial, ip_local, os_version }
→ Cloud: verifies token → mac_agents: status=active, registered_at=now
→ Agent starts:
    Loop 1: POST /agent/heartbeat every 30s
    Loop 2: GET  /agent/jobs     every 10s
```

### Step 6 — Device & Camera Setup (branch_admin)
```
Org admin creates branch_admin → shares credentials
Branch admin logs in:
→ Add device: type, IP, port, username, password (AES encrypted on save)
→ Add cameras: name, channel, rtsp_url
```

### Step 7 — Deploy Model (branch_admin)
```
Branch admin → Deployments → New Deployment
→ Select camera + select model
→ Backend builds pipeline JSON:
  { deployment_id, rtsp_url, model_presigned_url, inference_presigned_url, config }
→ deployments row created: { pipeline (JSONB), status=running, mac_agent_id }
```

### Step 8 — Mac Mini Picks Up Job (automatic)
```
GET /agent/jobs → returns pipeline configs for all running deployments
→ For each new deployment:
    Download model .pt via presigned URL → cache locally
    Download inference script via presigned URL
    Spawn Worker subprocess:
      python worker.py --rtsp <url> --model <path> --script <path> --dep_id <id>
→ For each removed deployment:
    Terminate that Worker subprocess
```

### Step 9 — Worker Detects Event
```
Worker processes RTSP frames continuously
→ Detection occurs
→ GET /agent/presigned-url { deployment_id, filename }
   ← returns { presigned_url, s3_key }
→ PUT screenshot directly to S3 via presigned_url (bypasses backend)
→ POST /agent/event {
    deployment_id,
    event_type: "person_detected",
    image_s3_key,
    triggered_at,
    metadata: { confidence, bounding_box, pipeline_id }
  }
→ Cloud: inserts events row, returns ok
```

### Step 10 — View Events
```
branch_admin  → events filtered to their branch only (RLS enforced)
org_admin     → events across all branches of their org (RLS enforced)
platform team → all events across all orgs (BYPASSRLS)
```

---

## 13. Mac Mini Agent Internal Structure

```
agent/
├── main.py                  # starts all loops on boot
├── config.json              # secret_token, branch_id, server_url
├── register.py              # POST /agent/register on first boot
├── poller.py                # GET /agent/jobs every 10s, manages workers
├── heartbeat.py             # POST /agent/heartbeat every 30s
├── worker.py                # one subprocess per camera, runs inference
├── event_pusher.py          # presigned URL fetch + S3 upload + POST /agent/event
├── shared/
│   └── venv/                # shared Python venv across all workers
└── models_cache/            # downloaded .pt files, reused across restarts
```

**Poller logic:**
```python
running = {}  # { deployment_id: subprocess }

while True:
    jobs = api.get("/agent/jobs")   # returns list of pipeline configs

    # start new workers
    for job in jobs:
        if job.deployment_id not in running:
            proc = subprocess.Popen([
                "python", "worker.py",
                "--pipeline", json.dumps(job.pipeline),
                "--dep_id", job.deployment_id
            ])
            running[job.deployment_id] = proc

    # stop removed workers
    for dep_id in list(running.keys()):
        if dep_id not in [j.deployment_id for j in jobs]:
            running[dep_id].terminate()
            del running[dep_id]

    sleep(10)
```

---

## 14. S3 Bucket Structure

```
your-bucket/
├── models/
│   ├── platform/
│   │   ├── yolov8_person_v1.pt
│   │   └── yolov8_person_v1_inference.py
│   └── orgs/
│       └── {org_id}/
│           ├── custom_model_v1.pt
│           └── custom_model_v1_inference.py
├── snapshots/
│   └── {org_id}/
│       └── {branch_id}/
│           └── {YYYY-MM-DD}/
│               └── {event_id}.jpg
└── logs/
    └── {mac_agent_id}/
        └── {YYYY-MM-DD}.log
```

---

## 15. NestJS Backend Folder Structure

```
apps/backend/src/
├── main.ts
├── app.module.ts
├── database/
│   └── database.module.ts          # TypeORM + RLS session setup
├── platform/
│   ├── auth/
│   ├── orgs/
│   ├── branches/
│   ├── models/
│   ├── events/
│   └── users/
├── org/
│   ├── auth/
│   ├── branches/
│   ├── users/
│   ├── models/
│   └── events/
├── branch/
│   ├── auth/
│   ├── devices/
│   ├── cameras/
│   ├── deployments/
│   └── events/
├── agent/
│   ├── register/
│   ├── heartbeat/
│   ├── jobs/
│   ├── presigned-url/
│   └── events/
├── common/
│   ├── guards/                     # JWT guard, secret_token guard
│   ├── decorators/
│   └── pipes/
└── utils/
    ├── s3.service.ts
    └── encryption.service.ts       # AES for device passwords
```

---

## 16. Key Rules (Never Break These)

1. **2 backends only** — NestJS on cloud, Python agent on Mac Mini
2. **Cloud never calls Mac Mini** — Mac Mini always initiates, cloud only responds
3. **super_admin via DB only** — direct SQL insert once, no UI, no signup
4. **RLS enforced at DB level** — super_admin has BYPASSRLS, all org queries go through RLS
5. **One Mac Mini per branch** — UNIQUE constraint on mac_agents.branch_id
6. **Platform models** — org_id = NULL, visible to all orgs
7. **Org models** — org_id set, visible only to branches of that org
8. **Device passwords** — AES-256 encrypted not hashed (must decrypt for RTSP)
9. **Screenshots** — uploaded directly to S3 via presigned URL, not through backend
10. **Events are denormalized** — branch_id + org_id stored directly for fast queries
11. **Models soft deleted** — is_deleted=true, never hard delete (deployments reference them)
12. **Pipeline as JSONB** — full deployment config stored in deployments.pipeline column
13. **One Worker per camera** — each active deployment spawns its own subprocess
14. **Shared venv on Mac** — all workers share the same Python environment
15. **Branch must be approved** before org_admin can add users or generate Mac token
