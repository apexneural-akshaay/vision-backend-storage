# Backend API Requirements — Vision Platform

**Base URL:** `https://api.visionplatform.com`  
**Auth:** `Authorization: Bearer <jwt_token>` on every request  
**Branch scope:** `X-Active-Branch: <branch_id>` header required for all `/branch/*` endpoints  
**Dates:** ISO 8601 strings in all responses/requests

---

## Table of Contents

1. [Platform Admin — Client Accounts](#1-platform-admin--client-accounts)
2. [Org Portal — Branches](#21-branches)
3. [Org Portal — Org Users](#22-org-users)
4. [Org Portal — Branch Users](#23-branch-users)
5. [Org Portal — Models](#24-models)
6. [Org Portal — Events](#25-events)
7. [Devices — MACs](#31-mac-devices)
8. [Devices — Cameras](#32-cameras)
9. [Devices — Zones](#33-zones)
10. [Devices — Model Deployments](#34-model-deployments-per-mac)
11. [Devices — Alerts](#35-alerts)
12. [Devices — Events](#36-vision-events-detection-stream)
13. [Devices — Incidents](#37-incidents)
14. [Settings — Profile](#41-profile)
15. [Settings — Notification Channels](#42-notification-channels)
16. [Settings — Alert Routing](#43-alert-routing-rules)
17. [Settings — Alert SLA](#44-alert-sla)
18. [Settings — On-Call Schedule](#45-on-call-schedule)
19. [Settings — API Keys](#46-api-keys)
20. [Settings — Webhooks](#47-webhooks)
21. [Settings — Data Retention](#48-data-retention)
22. [Settings — Audit Log](#49-audit-log)
23. [Settings — Saved Views](#410-saved-views)
24. [Settings — White Label](#411-white-label-org-branding)
25. [Common Patterns](#5-common-patterns)
26. [Endpoint Count Summary](#6-endpoint-count-summary)

---

## 1. Platform Admin — Client Accounts

> Authenticated as `super_admin` or `admin` platform users.  
> "Client" in the UI = `org` in the backend.

---

### 1.1 List all orgs

```
GET /platform/orgs
```

**Auth:** PlatformGuard (`super_admin`, `admin`, `viewer`)  
**Query params:** `?status=active|inactive&plan=starter|professional|enterprise&page=1&limit=50`

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "ArmorBuild Construction",
      "industry": "Construction",
      "region": "North America",
      "status": "active",
      "subscription_plan": "enterprise",
      "branch_count": 37,
      "mac_count": 170,
      "camera_count": 1381,
      "online_percent": 98,
      "contact_email": "safety@armorbuild.com",
      "contract_start": "2024-01-15T00:00:00Z",
      "created_at": "2024-01-10T00:00:00Z"
    }
  ],
  "total": 20,
  "page": 1,
  "limit": 50
}
```

---

### 1.2 Get single org

```
GET /platform/orgs/:id
```

**Response:** Single org object (same shape as list item above).

---

### 1.3 Org overview stats

```
GET /platform/orgs/:id/stats
```

**Auth:** PlatformGuard

**Response:**
```json
{
  "org_id": "uuid",
  "branch_count": 37,
  "mac_count": 170,
  "camera_count": 1381,
  "online_macs": 168,
  "online_cameras": 1354,
  "active_alerts": 12,
  "subscription_plan": "enterprise",
  "contract_start": "2024-01-15T00:00:00Z",
  "contact_email": "safety@armorbuild.com"
}
```

---

### 1.4 Branches for a specific org

```
GET /platform/orgs/:id/branches
```

**Query params:** `?status=approved|pending|rejected`

**Response:**
```json
[
  {
    "id": "uuid",
    "org_id": "uuid",
    "name": "Mumbai HQ",
    "address": "12 Marine Drive",
    "timezone": "Asia/Kolkata",
    "status": "approved",
    "approved_by": "uuid",
    "approved_at": "2024-01-20T10:00:00Z",
    "created_at": "2024-01-15T00:00:00Z",
    "mac_count": 2,
    "camera_count": 8,
    "online_mac_count": 2
  }
]
```

---

### 1.5 Org users (platform view)

```
GET /platform/orgs/:id/users
```

**Auth:** PlatformGuard (`super_admin`, `admin`)

**Response:**
```json
[
  {
    "id": "uuid",
    "name": "Arjun Mehta",
    "email": "arjun@armorbuild.com",
    "role": "org_admin",
    "status": "active",
    "last_login": "2024-05-05T09:00:00Z",
    "created_at": "2024-01-15T00:00:00Z"
  }
]
```

---

### 1.6 Org subscription plan

```
GET /platform/orgs/:id/plan
```

**Auth:** PlatformGuard (`super_admin`, `admin`)

**Response:**
```json
{
  "org_id": "uuid",
  "plan": "enterprise",
  "price_monthly": null,
  "custom_pricing": true,
  "limits": {
    "branches": null,
    "cameras": null,
    "users": null,
    "models": 20,
    "retention_days": 365
  },
  "features": [
    "unlimited_branches",
    "unlimited_cameras",
    "custom_models",
    "white_label",
    "sla_guarantee",
    "api_access",
    "priority_support"
  ],
  "model_ids": ["b1","b2","b4","b5","b6","b7","b8","b9","b10","b11","b12","b13","b14","b15","custom"],
  "contract_start": "2024-01-15T00:00:00Z",
  "contract_end": null,
  "auto_renew": true
}
```

**Plan tiers:**

| Plan | branches | cameras | users | models | retention |
|---|---|---|---|---|---|
| `starter` | 5 | 100 | 10 | 3 | 30 days |
| `professional` | 25 | 500 | 30 | 8 | 90 days |
| `enterprise` | unlimited | unlimited | unlimited | 20 | 365 days |

---

### 1.7 Update org plan

```
PATCH /platform/orgs/:id/plan
```

**Auth:** `super_admin` only

**Body:**
```json
{
  "plan": "professional",
  "custom_pricing": false,
  "price_monthly": 999,
  "contract_end": "2025-01-15T00:00:00Z",
  "auto_renew": true
}
```

---

### 1.8 MAC devices for a branch (platform view)

```
GET /platform/branches/:id/macs
```

**Response:**
```json
[
  {
    "id": "uuid",
    "branch_id": "uuid",
    "org_id": "uuid",
    "display_name": "Mac Mini — Entrance",
    "serial_number": "C07XY1234Z",
    "model": "Mac Mini M2",
    "status": "online",
    "ip_address": "192.168.1.50",
    "version": "2.4.1",
    "camera_count": 4,
    "last_heartbeat": "2024-05-05T10:23:00Z",
    "paired_at": "2024-01-15T09:00:00Z",
    "cpu_usage": 42,
    "memory_usage": 65,
    "disk_usage": 38,
    "uptime": 1209600
  }
]
```

---

### 1.9 Live detection event stream (platform view)

```
GET /platform/events
```

**Query params:**

| Param | Type | Description |
|---|---|---|
| `org_id` | uuid | Filter by org |
| `branch_id` | uuid | Filter by branch |
| `pipeline` | string | `ppe \| fire_smoke \| defect \| vehicle \| access_control` |
| `severity` | string | `critical \| warning \| info` |
| `from` | ISO date | Start of window |
| `to` | ISO date | End of window |
| `page` | int | Default 1 |
| `limit` | int | Default 50, max 200 |

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "type": "ppe_violation",
      "pipeline": "ppe",
      "severity": "critical",
      "confidence": 0.94,
      "org_id": "uuid",
      "org_name": "ArmorBuild Construction",
      "branch_id": "uuid",
      "branch_name": "Mumbai HQ",
      "mac_id": "uuid",
      "camera_id": "uuid",
      "camera_name": "Entrance Cam",
      "zone_id": "uuid",
      "zone_name": "Hazmat Zone A",
      "timestamp": "2024-05-05T10:22:00Z",
      "thumbnail_url": "https://cdn.example.com/event-thumb.jpg"
    }
  ],
  "total": 1024,
  "page": 1,
  "limit": 50
}
```

---

### 1.10 MAC device health telemetry (platform view)

```
GET /platform/macs/:id/telemetry
```

**Response:**
```json
{
  "mac_id": "uuid",
  "cpu_usage": 42,
  "memory_usage": 65,
  "disk_usage": 38,
  "gpu_usage": 71,
  "uptime": 1209600,
  "temperature": 58,
  "network_in_kbps": 1240,
  "network_out_kbps": 320,
  "camera_count": 4,
  "online_camera_count": 4,
  "active_pipelines": ["ppe-v3", "fire-v2"],
  "last_heartbeat": "2024-05-05T10:23:00Z"
}
```

---

### 1.11 Cameras for a MAC (platform view)

```
GET /platform/macs/:id/cameras
```

**Response:** `Camera[]` — see [§3.2 Cameras](#32-cameras) for full shape.

---

## 2. Org Portal

> Scoped to the **org portal** (customer-facing). Auth = `OrgGuard`.  
> `org_admin` role maps to frontend `Owner`. `org_viewer` maps to `RegionManager`.  
> All `/org/*` endpoints require a valid org JWT (`user_type: org`).

---

### 2.1 Branches

#### List org branches

```
GET /org/branches
```

**Auth:** OrgGuard (`org_admin`, `org_viewer`)

**Response:**
```json
[
  {
    "id": "uuid",
    "org_id": "uuid",
    "name": "Mumbai HQ",
    "address": "12 Marine Drive, Mumbai",
    "timezone": "Asia/Kolkata",
    "status": "approved",
    "approved_at": "2024-01-20T10:00:00Z",
    "created_at": "2024-01-15T00:00:00Z",
    "mac_count": 2,
    "camera_count": 8,
    "online_mac_count": 2
  }
]
```

**`status` enum:** `approved | pending | rejected`

---

#### Create branch

```
POST /org/branches
```

**Auth:** `org_admin` only

**Body:**
```json
{
  "name": "Delhi North Office",
  "address": "Plot 42, Rohini Sector 9, Delhi",
  "timezone": "Asia/Kolkata"
}
```

**Validation:**

| Field | Rule |
|---|---|
| `name` | required, max 100 chars |
| `address` | required, max 255 chars |
| `timezone` | valid IANA timezone string |

**Response:** Created branch with `status: "pending"` (requires platform approval).

---

### 2.2 Org Users

> Org users are `org_admin` and `org_viewer` roles — the org's own admin team.  
> Branch-level staff (store managers, monitors) are managed under [§2.3](#23-branch-users).

#### List org users

```
GET /org/users
```

**Auth:** OrgGuard (`org_admin`, `org_viewer`)

**Response:**
```json
[
  {
    "id": "uuid",
    "name": "Arjun Mehta",
    "email": "arjun@acme.com",
    "role": "org_admin",
    "status": "active",
    "last_login": "2024-05-05T09:00:00Z",
    "created_at": "2024-01-15T00:00:00Z"
  }
]
```

---

#### Invite org user

```
POST /org/users
```

**Auth:** `org_admin` only

**Body:**
```json
{
  "name": "Priya Sharma",
  "email": "priya@acme.com",
  "role": "org_admin"
}
```

**`role` enum:** `org_admin | org_viewer`

**Response:**
```json
{
  "id": "uuid",
  "name": "Priya Sharma",
  "email": "priya@acme.com",
  "role": "org_admin",
  "status": "active",
  "temp_password": "Acme@1234",
  "created_at": "2024-05-05T10:00:00Z"
}
```

> `temp_password` is returned **only at creation**. User must change it on first login (`must_change_password: true`).

---

#### Update org user

```
PATCH /org/users/:id
```

**Auth:** `org_admin` only

**Body:**
```json
{
  "role": "org_viewer"
}
```

---

#### Disable org user

```
PATCH /org/users/:id/disable
```

**Auth:** `org_admin` only  
**Body:** `{}`  
**Response:** Updated user with `status: "disabled"`

---

#### Enable org user

```
PATCH /org/users/:id/enable
```

**Auth:** `org_admin` only  
**Body:** `{}`  
**Response:** Updated user with `status: "active"`

---

### 2.3 Branch Users

> Branch users are `branch_admin` (StoreManager) and `branch_viewer` (Monitor) roles.  
> They belong to a specific branch and can only access that branch's portal.

#### List branch users

```
GET /org/users/branch-users
```

**Auth:** OrgGuard (`org_admin`, `org_viewer`)  
**Query:** `?branch_id=<uuid>&role=branch_admin|branch_viewer&status=active|disabled|pending`

**Response:**
```json
[
  {
    "id": "uuid",
    "name": "Divya Reddy",
    "email": "divya@acme.com",
    "role": "branch_admin",
    "status": "active",
    "branch_id": "uuid",
    "branch_name": "Mumbai HQ",
    "last_login": "2024-05-05T08:00:00Z",
    "created_at": "2024-02-01T00:00:00Z"
  }
]
```

---

#### Create branch user

```
POST /org/users/branch-user
```

**Auth:** `org_admin` only

**Body:**
```json
{
  "name": "Divya Reddy",
  "email": "divya@acme.com",
  "role": "branch_admin",
  "branch_id": "uuid"
}
```

**`role` enum:** `branch_admin | branch_viewer`

**Response:**
```json
{
  "id": "uuid",
  "name": "Divya Reddy",
  "email": "divya@acme.com",
  "role": "branch_admin",
  "branch_id": "uuid",
  "branch_name": "Mumbai HQ",
  "status": "active",
  "temp_password": "Branch@5678",
  "created_at": "2024-05-05T10:00:00Z"
}
```

> `temp_password` returned **only at creation** — show once, discard.

---

#### Update branch user assignments

```
PATCH /org/users/branch/:id/assignments
```

**Auth:** `org_admin` only

**Body:**
```json
{
  "branch_id": "uuid",
  "role": "branch_viewer"
}
```

---

#### Disable branch user

```
PATCH /org/users/branch/:id/disable
```

**Auth:** `org_admin` only  
**Body:** `{}`

---

#### Enable branch user

```
PATCH /org/users/branch/:id/enable
```

**Auth:** `org_admin` only  
**Body:** `{}`

---

### 2.4 Models

> The org's available models are gated by their subscription plan.  
> They can activate/deactivate models within their plan's model allowance.

#### List org models

```
GET /org/models
```

**Auth:** OrgGuard

**Response:**
```json
[
  {
    "id": "uuid",
    "model_zoo_id": "b6",
    "name": "PPE Compliance",
    "category": "Safety",
    "version": "3.1.2",
    "status": "active",
    "deployed_mac_count": 4,
    "added_at": "2024-01-15T00:00:00Z"
  }
]
```

---

#### Add model to org

```
POST /org/models
```

**Auth:** `org_admin` only

**Body:**
```json
{
  "model_zoo_id": "b6"
}
```

**Validation:** Model must be included in the org's current subscription plan. Returns `403` if plan limit reached.

---

#### Remove model from org

```
DELETE /org/models/:id
```

**Auth:** `org_admin` only  
**Note:** Cascades — removes all active deployments of this model across org's MACs.

---

### 2.5 Events

#### List org events

```
GET /org/events
```

**Auth:** OrgGuard (`org_admin`, `org_viewer`)

**Query params:**

| Param | Type | Values |
|---|---|---|
| `branch_id` | uuid | Filter by branch |
| `pipeline` | string | `ppe \| fire_smoke \| defect \| vehicle \| access_control` |
| `severity` | string | `critical \| warning \| info` |
| `from` | ISO date | Start of window |
| `to` | ISO date | End of window |
| `page` | int | Default 1 |
| `limit` | int | Default 50, max 200 |

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "type": "ppe_violation",
      "pipeline": "ppe",
      "severity": "critical",
      "confidence": 0.94,
      "branch_id": "uuid",
      "branch_name": "Mumbai HQ",
      "mac_id": "uuid",
      "camera_id": "uuid",
      "camera_name": "Entrance Cam",
      "zone_id": "uuid",
      "zone_name": "Hazmat Zone A",
      "timestamp": "2024-05-05T10:22:00Z",
      "thumbnail_url": "https://cdn.example.com/thumb.jpg"
    }
  ],
  "total": 1024,
  "page": 1,
  "limit": 50
}
```

---

## 3. Devices (Branch-level)

> Scoped to the **branch portal**. Auth = `BranchGuard`.  
> All requests require `X-Active-Branch: <branch_id>` header.

---

### 3.1 MAC Devices

#### List MACs for branch

```
GET /branch/macs
```

**Headers:** `X-Active-Branch: <branch_id>`  
**Auth:** BranchGuard (`branch_admin`, `branch_viewer`)  
**Response:** `MacDevice[]` — same shape as [§1.8](#18-mac-devices-for-a-branch-platform-view)

---

#### Get single MAC

```
GET /branch/macs/:id
```

---

#### Pair a new MAC

```
POST /branch/macs
```

**Auth:** `branch_admin` only

**Body:**
```json
{
  "secret_token": "string",
  "display_name": "Mac Mini — Entrance"
}
```

> `secret_token` is generated by `POST /platform/branches/:id/mac-token`

---

#### Update MAC

```
PATCH /branch/macs/:id
```

**Auth:** `branch_admin` only  
**Body:** `{ "display_name": "string" }`

---

#### Unpair MAC

```
DELETE /branch/macs/:id
```

**Auth:** `branch_admin` only  
**Note:** Cascades — removes all cameras registered under this MAC.

---

#### MAC telemetry

```
GET /branch/macs/:id/telemetry
```

**Response:** Same shape as [§1.10](#110-mac-device-health-telemetry-platform-view)

---

### 3.2 Cameras

#### List cameras for branch

```
GET /branch/cameras
```

**Query:** `?mac_id=<uuid>&status=online|offline|degraded`

**Response:**
```json
[
  {
    "id": "uuid",
    "mac_id": "uuid",
    "branch_id": "uuid",
    "org_id": "uuid",
    "channel_number": 1,
    "name": "Entrance Camera",
    "source_type": "rtsp",
    "stream_url": "rtsp://192.168.1.50:554/stream1",
    "status": "online",
    "last_seen": "2024-05-05T10:22:00Z",
    "resolution": "1080p",
    "fps": 25,
    "thumbnail_url": "https://cdn.example.com/thumb.jpg",
    "ptz_enabled": false,
    "floor": "Ground Floor",
    "camera_tag": "CAM-01",
    "mount_angle": 180,
    "view_angle": 120,
    "coverage_area": "Main entrance lobby, 12m × 6m",
    "zone_ids": ["uuid"],
    "pipeline_ids": ["ppe-v3"]
  }
]
```

---

#### Get single camera

```
GET /branch/cameras/:id
```

---

#### Add camera

```
POST /branch/cameras
```

**Auth:** `branch_admin` only

**Body:**
```json
{
  "mac_id": "uuid",
  "channel_number": 1,
  "name": "Entrance Camera",
  "source_type": "rtsp",
  "stream_url": "rtsp://192.168.1.50:554/stream1",
  "resolution": "1080p",
  "fps": 25,
  "ptz_enabled": false,
  "floor": "Ground Floor",
  "camera_tag": "CAM-01",
  "mount_angle": 180,
  "view_angle": 120,
  "coverage_area": "Main entrance lobby"
}
```

**Validation:**

| Field | Rule |
|---|---|
| `source_type` | `rtsp \| nvr \| scan` |
| `resolution` | `720p \| 1080p \| 4K` |
| `channel_number` | integer 1–16 |
| `fps` | integer 1–60 |
| `mount_angle` | integer 0–359 |
| `view_angle` | integer 1–360 |

---

#### Update camera

```
PATCH /branch/cameras/:id
```

**Body:** Any subset of the add-camera fields.

---

#### Remove camera

```
DELETE /branch/cameras/:id
```

**Note:** Cascades — removes all zones for this camera.

---

#### Camera heartbeat (MAC agent)

```
POST /branch/cameras/:id/heartbeat
```

**Body:** `{}` — sets `last_seen = now`, `status = online`

---

### 3.3 Zones

#### List zones for a camera

```
GET /branch/cameras/:camera_id/zones
```

**Response:**
```json
[
  {
    "id": "uuid",
    "camera_id": "uuid",
    "name": "Hazmat Area A",
    "color": "#ef4444",
    "points": [
      { "x": 0.1, "y": 0.2 },
      { "x": 0.5, "y": 0.8 }
    ],
    "rules": {
      "ppe_required": ["hard_hat", "vest"],
      "sensitivity": "high",
      "alert_after_violations": 1,
      "within_minutes": 1
    }
  }
]
```

---

#### Create zone

```
POST /branch/cameras/:camera_id/zones
```

**Body:**
```json
{
  "name": "Hazmat Area A",
  "color": "#ef4444",
  "points": [{ "x": 0.1, "y": 0.2 }, { "x": 0.5, "y": 0.8 }],
  "rules": {
    "ppe_required": ["hard_hat", "vest"],
    "sensitivity": "high",
    "alert_after_violations": 1,
    "within_minutes": 1
  }
}
```

**Validation:**

| Field | Rule |
|---|---|
| `ppe_required[]` | `hard_hat \| vest \| glasses \| gloves` |
| `sensitivity` | `low \| medium \| high` |
| `points` | min 3, max 20 items |
| `points[].x`, `points[].y` | float 0.0–1.0 (normalised to frame dimensions) |

---

#### Update zone

```
PATCH /branch/cameras/:camera_id/zones/:zone_id
```

**Body:** Any subset of the create fields.

---

#### Delete zone

```
DELETE /branch/cameras/:camera_id/zones/:zone_id
```

---

### 3.4 Model Deployments (per MAC)

#### List deployments for a MAC

```
GET /branch/macs/:mac_id/deployments
```

**Response:**
```json
[
  {
    "id": "uuid",
    "mac_id": "uuid",
    "model_id": "uuid",
    "model_name": "PPE Detector v3",
    "model_version": "3.1.2",
    "camera_ids": ["uuid"],
    "enabled": true,
    "priority": 1,
    "deployed_at": "2024-04-01T10:00:00Z",
    "stats": {
      "detections_today": 412,
      "violations_today": 23,
      "avg_confidence": 0.91,
      "inference_ms": 14
    }
  }
]
```

---

#### Deploy model to MAC

```
POST /branch/macs/:mac_id/deployments
```

**Body:**
```json
{
  "model_id": "uuid",
  "camera_ids": ["uuid"]
}
```

> Omit `camera_ids` to apply to all cameras on the MAC.

---

#### Toggle deployment on/off

```
PATCH /branch/macs/:mac_id/deployments/:deployment_id
```

**Body:** `{ "enabled": true | false }`

---

#### Reorder deployment priorities

```
PUT /branch/macs/:mac_id/deployments/order
```

**Body:** `{ "deployment_ids": ["uuid1", "uuid2"] }` — array order = priority order.

---

#### Remove deployment

```
DELETE /branch/macs/:mac_id/deployments/:deployment_id
```

---

### 3.5 Alerts

#### List alerts

```
GET /branch/alerts
```

**Query params:**

| Param | Type | Values |
|---|---|---|
| `status` | string | `active \| acknowledged \| resolved` |
| `severity` | string | `critical \| warning \| info` |
| `type` | string | See AlertType enum in [§5](#5-common-patterns) |
| `camera_id` | uuid | |
| `from` | ISO date | |
| `to` | ISO date | |
| `page` | int | Default 1 |
| `limit` | int | Default 50, max 200 |

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "type": "ppe_violation",
      "severity": "critical",
      "title": "PPE Violation Detected",
      "message": "Worker without hard hat in Hazmat Zone A",
      "org_id": "uuid",
      "branch_id": "uuid",
      "mac_id": "uuid",
      "camera_id": "uuid",
      "camera_name": "Entrance Cam",
      "zone_id": "uuid",
      "zone_name": "Hazmat Zone A",
      "event_id": "uuid",
      "timestamp": "2024-05-05T10:22:00Z",
      "status": "active",
      "acknowledged_at": null,
      "resolved_at": null
    }
  ],
  "total": 340,
  "page": 1,
  "limit": 50
}
```

---

#### Acknowledge alert

```
PATCH /branch/alerts/:id/acknowledge
```

**Body:** `{}`

---

#### Resolve alert

```
PATCH /branch/alerts/:id/resolve
```

**Body:** `{}`

---

#### Bulk acknowledge

```
POST /branch/alerts/bulk-acknowledge
```

**Body:** `{ "ids": ["uuid"] }`  
**Response:** `{ "updated": 2 }`

---

#### Bulk resolve

```
POST /branch/alerts/bulk-resolve
```

**Body:** `{ "ids": ["uuid"] }`  
**Response:** `{ "updated": 2 }`

---

### 3.6 Vision Events (detection stream)

#### List events

```
GET /branch/events
```

**Query params:** `type`, `severity`, `camera_id`, `zone_id`, `from`, `to`, `page`, `limit`

**Response:** Same envelope shape as [§2.5](#25-events), scoped to the active branch.

---

#### Submit feedback on event

```
PATCH /branch/events/:id/feedback
```

**Body:**
```json
{
  "feedback": "correct | wrong",
  "feedback_note": "False positive — mannequin in frame"
}
```

---

### 3.7 Incidents

#### List incidents

```
GET /branch/incidents
```

**Query:** `?status=open|in_progress|closed&severity=minor|moderate|serious|critical&page=1&limit=50`

---

#### Get incident

```
GET /branch/incidents/:id
```

**Response:**
```json
{
  "id": "uuid",
  "title": "PPE non-compliance — Ground Floor",
  "severity": "serious",
  "status": "in_progress",
  "source_alert_id": "uuid",
  "org_id": "uuid",
  "branch_id": "uuid",
  "camera_id": "uuid",
  "camera_name": "Entrance Cam",
  "zone_name": "Hazmat Zone A",
  "worker_identifier": "Badge #1234",
  "follow_up_required": true,
  "follow_up_due_at": "2024-05-07T17:00:00Z",
  "actions": [
    {
      "id": "uuid",
      "action_type": "verbal_warning",
      "note": "Warned worker verbally",
      "taken_by_name": "Arjun Mehta",
      "taken_at": "2024-05-05T10:25:00Z"
    }
  ],
  "created_by_name": "Arjun Mehta",
  "created_at": "2024-05-05T10:23:00Z",
  "closed_at": null
}
```

---

#### Create incident

```
POST /branch/incidents
```

**Body:**
```json
{
  "title": "PPE non-compliance — Ground Floor",
  "severity": "serious",
  "camera_id": "uuid",
  "zone_name": "Hazmat Zone A",
  "worker_identifier": "Badge #1234",
  "follow_up_required": true,
  "follow_up_due_at": "2024-05-07T17:00:00Z",
  "source_alert_id": "uuid",
  "initial_action": {
    "action_type": "verbal_warning",
    "note": "Warned worker verbally"
  }
}
```

**Severity enum:** `minor | moderate | serious | critical`

---

#### Update incident status

```
PATCH /branch/incidents/:id/status
```

**Body:** `{ "status": "open | in_progress | closed" }`

---

#### Add action to incident

```
POST /branch/incidents/:id/actions
```

**Body:**
```json
{
  "action_type": "formal_warning",
  "note": "HR notified, written warning issued"
}
```

**action_type enum:**
```
verbal_warning | ppe_provided | area_cordoned | worker_removed |
complied_immediately | refused_escalated | could_not_identify |
formal_warning | other
```

---

#### Close incident

```
PATCH /branch/incidents/:id/close
```

---

#### Reopen incident

```
PATCH /branch/incidents/:id/reopen
```

---

## 4. Settings

> All `/settings/*` endpoints are **org-scoped** (`OrgGuard`).  
> `org_admin` can read and write. `org_viewer` can read only.

---

### 4.1 Profile

#### Get current user profile

```
GET /auth/me
```

**Response:**
```json
{
  "id": "uuid",
  "name": "Arjun Mehta",
  "email": "arjun@acme.com",
  "phone": "+91 98765 43210",
  "role": "org_admin",
  "job_title": "Safety Manager",
  "org_id": "uuid",
  "must_change_password": false,
  "last_login": "2024-05-05T09:00:00Z"
}
```

---

#### Update profile

```
PATCH /auth/me
```

**Body (all optional):** `name`, `phone`, `job_title`, `avatar_url`

---

#### Change password

```
POST /auth/change-password
```

**Body:** `{ "current_password": "string", "new_password": "string" }`  
**Validation:** min 8 chars, uppercase + lowercase + number + special char.

---

### 4.2 Notification Channels

#### Get notification config

```
GET /settings/notifications
```

**Response:**
```json
{
  "whatsapp": { "enabled": true, "phone_numbers": ["+91 98765 43210"], "enabled_severities": ["critical","warning"], "daily_summary_enabled": true, "daily_summary_time": "09:00" },
  "email":    { "enabled": true, "email_addresses": ["safety@acme.com"], "enabled_severities": ["critical"] },
  "push":     { "enabled": false, "enabled_severities": ["critical","warning"] }
}
```

---

#### Update notification config

```
PUT /settings/notifications
```

**Body:** Same shape as response (full replace).

---

### 4.3 Alert Routing Rules

#### List rules

```
GET /settings/alert-routing
```

---

#### Create rule

```
POST /settings/alert-routing
```

**Body:**
```json
{
  "name": "Critical alerts → all channels",
  "conditions": {
    "alert_type": "ppe_violation | any",
    "severity": "critical | warning | info | any",
    "branch_id": "<uuid> | all"
  },
  "destinations": {
    "teams": ["#safety-alerts"],
    "whatsapp": ["+91..."],
    "email": ["safety@acme.com"]
  }
}
```

---

#### Update rule

```
PATCH /settings/alert-routing/:id
```

---

#### Delete rule

```
DELETE /settings/alert-routing/:id
```

---

### 4.4 Alert SLA

#### Get SLA config

```
GET /settings/sla
```

---

#### Update SLA config

```
PUT /settings/sla
```

**Body:** Full SLA config object with `rules` per severity + `escalation_tiers[]`.

---

### 4.5 On-Call Schedule

#### List shifts

```
GET /settings/oncall/shifts
```

---

#### Create shift

```
POST /settings/oncall/shifts
```

**Body:** `{ "day": "Mon|...|Sun", "start_time": "HH:MM", "end_time": "HH:MM", "assignee_id": "uuid", "color": "#hex" }`

---

#### Update shift

```
PATCH /settings/oncall/shifts/:id
```

---

#### Delete shift

```
DELETE /settings/oncall/shifts/:id
```

---

### 4.6 API Keys

#### List API keys

```
GET /settings/api-keys
```

**Auth:** `org_admin` only

---

#### Create API key

```
POST /settings/api-keys
```

**Body:** `{ "name": "string" }`  
**Response includes:** `key` field (full value — returned **once only**).

---

#### Revoke API key

```
DELETE /settings/api-keys/:id
```

---

### 4.7 Webhooks

#### List webhooks

```
GET /settings/webhooks
```

---

#### Create webhook

```
POST /settings/webhooks
```

**Body:** `{ "name": "string", "url": "https://...", "events": ["alert.triggered"], "active": true }`

**Supported events:**
```
alert.triggered | event.detected | camera.status_changed |
mac.status_changed | report.generated | incident.created | incident.closed
```

**Response includes:** `secret` (HMAC signing key — returned **once only**).

---

#### Update webhook

```
PATCH /settings/webhooks/:id
```

---

#### Delete webhook

```
DELETE /settings/webhooks/:id
```

---

### 4.8 Data Retention

#### Get retention config

```
GET /settings/retention
```

**Auth:** `org_admin` only

**Response:** `{ "retention_days": 30, "storage_used_percent": 47, "storage_used_gb": 470, "storage_total_gb": 1000 }`

---

#### Update retention

```
PATCH /settings/retention
```

**Body:** `{ "retention_days": 7 }`  
**Allowed values:** `7 | 14 | 30 | 60 | 90 | 180`

---

### 4.9 Audit Log

```
GET /settings/audit-log
```

**Query:** `from`, `to`, `actor_id`, `action`, `page`, `limit`

**Response:** Paginated list of audit entries with `actor_name`, `action`, `resource_type`, `resource_id`, `ip_address`, `timestamp`.

---

### 4.10 Saved Views

#### List

```
GET /settings/saved-views
```

---

#### Create

```
POST /settings/saved-views
```

**Body:** `{ "name": "string", "page": "alerts|events|cameras|incidents", "filters": {} }`

---

#### Delete

```
DELETE /settings/saved-views/:id
```

---

### 4.11 White Label (Org branding)

#### Get config

```
GET /settings/white-label
```

**Auth:** `org_admin` only

---

#### Update config

```
PATCH /settings/white-label
```

**Body (all optional):** `brand_name`, `logo_url`, `favicon_url`, `primary_color`, `support_email`, `support_phone`

---

## 5. Common Patterns

### Error responses

```json
{ "statusCode": 400, "message": ["channel_number must not be greater than 16"], "error": "Bad Request" }
{ "statusCode": 401, "message": "Unauthorized" }
{ "statusCode": 403, "message": "Insufficient role", "error": "Forbidden" }
{ "statusCode": 404, "message": "Camera not found" }
{ "statusCode": 409, "message": "Serial number already paired" }
```

### Pagination envelope

```json
{ "data": [...], "total": 1024, "page": 1, "limit": 50 }
```

### Guard hierarchy

| Guard | Roles |
|---|---|
| `PlatformGuard` | `super_admin`, `admin`, `viewer` (platform users) |
| `OrgGuard` | `org_admin`, `org_viewer` (org portal users) |
| `BranchGuard` | `branch_admin`, `branch_viewer` + `X-Active-Branch` header |

### Frontend role mapping

| Backend role | Frontend `UserRole` | Permissions |
|---|---|---|
| `org_admin` | `Owner` | Full org read/write |
| `org_viewer` | `RegionManager` | Org read-only |
| `branch_admin` | `StoreManager` | Branch read/write |
| `branch_viewer` | `Monitor` | Branch read-only |

### AlertType enum

```
camera_offline | camera_stream_degraded | ppe_violation | zone_intrusion |
edge_device_offline | mac_high_cpu | mac_high_memory | storage_low |
license_expiring | loitering | fire_smoke | crowd_density | perimeter_breach |
vehicle_detected | fall_detected | tailgating | wrong_direction | manual_sos
```

### Enums reference

| Field | Allowed values |
|---|---|
| `mac_model` | `Mac Mini M2 \| Mac Mini M1 \| Mac Mini Intel` |
| `mac_status` | `online \| offline \| degraded` |
| `camera_source_type` | `rtsp \| nvr \| scan` |
| `camera_resolution` | `720p \| 1080p \| 4K` |
| `ppe_type` | `hard_hat \| vest \| glasses \| gloves` |
| `zone_sensitivity` | `low \| medium \| high` |
| `alert_severity` | `critical \| warning \| info` |
| `alert_status` | `active \| acknowledged \| resolved` |
| `incident_severity` | `minor \| moderate \| serious \| critical` |
| `incident_status` | `open \| in_progress \| closed` |
| `incident_action_type` | `verbal_warning \| ppe_provided \| area_cordoned \| worker_removed \| complied_immediately \| refused_escalated \| could_not_identify \| formal_warning \| other` |
| `pipeline` | `ppe \| fire_smoke \| defect \| vehicle \| access_control` |
| `subscription_plan` | `starter \| professional \| enterprise` |
| `org_role` | `org_admin \| org_viewer` |
| `branch_role` | `branch_admin \| branch_viewer` |
| `branch_status` | `approved \| pending \| rejected` |
| `weekday` | `Mon \| Tue \| Wed \| Thu \| Fri \| Sat \| Sun` |
| `retention_days` | `7 \| 14 \| 30 \| 60 \| 90 \| 180` |
| `event_feedback` | `correct \| wrong` |

---

## 6. Endpoint Count Summary

| Group | Endpoints |
|---|---|
| Platform Admin — Client Accounts | 11 |
| Org Portal — Branches | 2 |
| Org Portal — Org Users | 5 |
| Org Portal — Branch Users | 6 |
| Org Portal — Models | 3 |
| Org Portal — Events | 1 |
| Branch — MACs | 6 |
| Branch — Cameras | 6 |
| Branch — Zones | 4 |
| Branch — Model Deployments | 5 |
| Branch — Alerts | 6 |
| Branch — Events | 2 |
| Branch — Incidents | 7 |
| Settings — Profile | 3 |
| Settings — Notifications | 2 |
| Settings — Alert Routing | 4 |
| Settings — SLA | 2 |
| Settings — On-Call | 4 |
| Settings — API Keys | 3 |
| Settings — Webhooks | 4 |
| Settings — Data Retention | 2 |
| Settings — Audit Log | 1 |
| Settings — Saved Views | 3 |
| Settings — White Label | 2 |
| **Total** | **94** |
