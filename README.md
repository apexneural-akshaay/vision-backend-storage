# Vision Platform

A unified, visual ML operations platform for computer vision — build custom models, wire live camera pipelines, connect to factory-floor hardware, and ship to the edge, all from one canvas.

> **Authentication & RBAC** — see [AUTH.md](./AUTH.md) for the full role matrix, login flows, env vars, and how to run + test the auth layer.

## Table of Contents

- [Highlights](#highlights)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [Feature Tour](#feature-tour)
  - [Pipeline Builder](#pipeline-builder)
  - [Training](#training)
  - [Client Deployments](#client-deployments)
  - [Model Zoo](#model-zoo)
  - [Devices & Ops](#devices--ops)
  - [Settings](#settings)
- [Role-Based Access](#role-based-access)
- [Internationalisation](#internationalisation)
- [Development Scripts](#development-scripts)
- [Notes](#notes)

---

## Highlights

- **Visual Pipeline Builder** — drag-and-drop canvas with 150+ blocks covering detection, tracking, analytics, alerts, storage, industrial I/O, and custom code
- **End-to-end training workflow** — datasets → fine-tuning → evaluation → deployment with live GPU throughput metrics (img/s, VRAM, power draw, ETA)
- **Multi-pipeline detection** — live detection stream across PPE, Fire & Smoke, Defect, Vehicle, and Access Control pipelines with per-pipeline filter pills
- **Granular block configuration** — production-grade settings per block (NMS thresholds, PID tuning for PTZ, ONVIF credentials, OPC UA tags, JSONata transforms, and more)
- **Model library** — public model catalog (RF-DETR, YOLO26, YOLOv8, RetinaFace, people / vehicle / PPE / fire & smoke) plus your own fine-tuned models
- **Industrial integration** — native blocks for Siemens/Rockwell/Beckhoff PLCs, OPC UA, Modbus RTU/TCP, MQTT, and GPIO
- **Custom escape hatches** — run inline Python / JavaScript / shell, call any HTTP or SQL endpoint, load your own ONNX / TensorRT models
- **Role-aware navigation** — SuperAdmin · Admin · Operator · Viewer with per-route guards
- **14-language i18n** — full interface translation via react-i18next; sidebar, nav, and settings all respond to language changes in real time, with RTL support for Arabic
- **Polished UX** — dark/light/system themes, grid-snapped canvas, animated edges, persistent preferences (theme, language, timezone, number format)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript 5 |
| Build | Vite 5 |
| Monorepo | pnpm workspaces + Turbo |
| Routing | React Router 7 |
| State | Zustand (+ localStorage persistence) |
| Styling | Tailwind CSS 3 + CSS custom properties |
| i18n | i18next + react-i18next (14 locales) |
| Charts | Recharts |
| Maps | Leaflet + react-leaflet |
| Animation | Framer Motion |
| Icons | Lucide React |
| Notifications | react-hot-toast |

---

## Repository Structure

```
vision-platform/
├── apps/
│   └── platform/                 # Main admin dashboard (React + Vite)
│       └── src/
│           ├── app/              # Router, root providers
│           ├── components/       # Layout, shared, auth components
│           ├── features/
│           │   ├── pipeline-builder/   # Visual editor (11 categories, 150+ blocks)
│           │   ├── training/           # Datasets, fine-tuning, jobs, evaluation
│           │   ├── client-deployments/ # Clients, branches, Mac Minis, live feeds
│           │   ├── model-zoo/          # Pre-trained model catalog
│           │   ├── devices/            # Device overview & detail
│           │   └── ops/                # Operations monitoring
│           ├── stores/           # Zustand stores
│           ├── locales/          # i18n JSON files (14 languages)
│           ├── data/             # Mock data + nav config
│           └── lib/              # Utilities (i18n init, formatters, helpers)
├── packages/
│   ├── auth/                     # RBAC: roles, permissions, RoleGuard
│   ├── ui/                       # Shared component library
│   └── types/                    # Shared TypeScript types
├── turbo.json                    # Turbo task pipeline
├── pnpm-workspace.yaml           # Workspace config
└── package.json                  # Root scripts
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (20 recommended)
- pnpm 9+ (`npm i -g pnpm`)

### Install

```bash
pnpm install
```

### Run the dev server

```bash
pnpm dev
```

Opens on `http://localhost:5176` by default.

### Build for production

```bash
pnpm build
```

### Type-check the whole workspace

```bash
pnpm lint
```

---

## Feature Tour

### Pipeline Builder

A visual node-based editor where every camera, model, rule, and alert is a draggable block. Connect them on a grid-snapped canvas to build production computer-vision workflows.

**Block catalog — 11 flat categories (~150 blocks):**

| Category | Examples |
|---|---|
| **Model** | YOLO-World, Grounding DINO, SAM 2, CLIP, OCR (DocTR/GLM/EasyOCR/Google Vision), Claude/Gemini/OpenAI/Florence-2/Qwen-VL/SmolVLM2/Moondream2 |
| **Visualization** | Bounding Box, Polygon, Label, Heatmap, Blur, Pixelate, Trace, Zone, Line Counter, Keypoint, Grid |
| **Logic & Branching** | Continue If, Detections Filter, Overlap/Confidence Filter, Rate Limiter, If/Else, Switch/Case, Time Window |
| **Data Storage** | Platform Dataset Upload, Webhook, Platform Events, CSV, Local/S3 Sink, Database, Snapshot, Record Clip |
| **Notification** | Email, SMS (Twilio), WhatsApp, Phone Call, Telegram, Slack, Teams, Google Chat, Push, In-App Alert, Ticket, Custom Webhook |
| **Transformation** | Dynamic / Static / Relative Crop, Camera Calibration, QR Code Generator, Detection Offset, Detections Merge/Combine, Stitch Images, Resize |
| **Classical CV** | Preprocessing, Threshold, Blur, Grayscale, Contrast Eq, Morphological, Contours, Template Match, Dominant Color, SIFT, Focus, Size/Distance/Mask-Area Measurement |
| **Video** | ByteTrack, SORT, OC-SORT, Velocity, PTZ Tracking (ONVIF), Time in Zone, Line Counter, Path Deviation, Stabilizer, Motion Detection, Background Subtraction, Buffer, Re-ID, Identify Outliers, Identify Changes |
| **Advanced** | Property Definition, Expression, Perspective Correction, Dynamic Zone, Cosine Similarity, JSON Parser, VLM as Classifier/Detector, Image Slicer (SAHI), Cache, For Each, Parallel, Merge, Retry, Batch Collect, Debug |
| **Industrial Integration** | PLC Read/Write, OPC UA Read/Write, Modbus Read/Write, MQTT Publish/Subscribe, GPIO Trigger |
| **Custom** | Python, JavaScript, Shell, JSON Transform, Expression, HTTP, SQL, Custom Model Loader (ONNX / TensorRT / TorchScript / OpenVINO / CoreML), Reusable Template |

Routes: `/pipeline-builder/pipelines` · `/pipeline-builder/pipelines/new` · `/pipeline-builder/pipelines/:id` · `/pipeline-builder/deploy`

---

### Training

End-to-end model development workflow across five sub-sections:

| Section | Route | Description |
|---|---|---|
| **Dashboard** | `/training/dashboard` | Overview of runs, model versions, dataset stats |
| **Datasets** | `/training/datasets` | Upload, label, version, and split training data |
| **Fine-Tuning** | `/training/fine-tuning` | Configure and launch fine-tune runs against a base model from the Model Zoo |
| **Training Jobs** | `/training/jobs` | Monitor active and completed runs; active run cards show live GPU throughput (img/s, VRAM bar, power draw, ETA) |
| **Evaluation** | `/training/evaluation` | Compare runs side-by-side with mAP, precision/recall curves, and confusion matrices |

---

### Client Deployments

Camera and edge monitoring: clients → branches → Mac Minis → cameras.

- **Dashboard** — KPI cards (total cameras, active alerts, offline devices, pipelines running), live multi-pipeline detection stream with filter pills per pipeline type, AI anomaly analyst
- **Pipeline types** — PPE · Fire & Smoke · Defect · Vehicle · Access Control; each event carries a pipeline tag and is rendered with its own icon and colour scheme
- **Mac Mini detail** — per-device system health (CPU, RAM, disk, network), attached camera list, recent events
- **Live Feed Review** — SVG scene rendering, bounding box overlays, per-camera event timeline, detection confidence histograms

Routes: `/client-deployments/dashboard` · `/client-deployments/clients` · `/client-deployments/live-review`

---

### Model Zoo

50+ pre-trained vision models across base, domain-specific (retail / healthcare / manufacturing / education / etc.), and esoteric categories. Supports uploading local ONNX / TensorRT / TorchScript / OpenVINO / CoreML model files with metadata.

Route: `/model-zoo/catalog`

---

### Devices & Ops

Hardware health monitoring with live CPU / GPU / RAM / disk / network metrics and severity-graded alerts.

Route: `/devices/overview`

---

### Settings

Eight-section settings panel at `/settings`:

| Section | Contents |
|---|---|
| **Profile** | First name, last name, phone, job title |
| **Localization** | Language (14 options), timezone, date/time format, number format — all auto-save via Zustand persist |
| **Appearance** | Light / Dark / System theme, interface density, default landing page |
| **Notifications** | Per-event × per-channel matrix (Email · Slack · In-App), Slack channel mapping |
| **Security** | Password change, two-factor authentication (TOTP), active session management |
| **Team** | Member list with roles and status, invite new member |
| **Platform** | GPU compute defaults, max concurrent runs, detection thresholds, data retention, alert cooldown |
| **Integrations** | Slack workspace, outbound webhooks (HMAC-signed), SMTP, SSO (SAML 2.0 / OIDC / Azure AD / Okta) |

---

## Role-Based Access

Four roles with per-route guards via `@vision/auth`:

| Role | Access |
|---|---|
| **SuperAdmin** | Full platform, including user management |
| **Admin** | Full platform except user management |
| **Operator** | Client Deployments, Model Zoo, Pipeline Builder, Devices, Ops |
| **Viewer** | Read-only Client Deployments |

Auth is client-side via a Zustand store + sessionStorage — swap in a real auth backend when ready.

---

## Internationalisation

The platform ships with translations for 14 languages:

| Code | Language | Code | Language |
|---|---|---|---|
| `en` | English | `te` | Telugu |
| `hi` | Hindi | `ta` | Tamil |
| `ar` | Arabic (RTL) | `mr` | Marathi |
| `fr` | French | `kn` | Kannada |
| `es` | Spanish | `bn` | Bengali |
| `de` | German | `ja` | Japanese |
| `pt` | Portuguese | `zh` | Chinese (Simplified) |

Changing the language in **Settings → Localization** calls `i18n.changeLanguage()` immediately — no page reload required. The selected language is persisted to `localStorage` and restored on next load. Arabic sets `dir="rtl"` on the document root automatically.

Translation files live in `apps/platform/src/locales/*.json`. Each file covers `nav`, `settings`, `common`, `home`, `prefs`, and `platform` (sidebar labels) namespaces.

---

## Development Scripts

| Script | Purpose |
|---|---|
| `pnpm dev` | Run all dev servers (Turbo) |
| `pnpm build` | Production build across the workspace |
| `pnpm lint` | Type-check (`tsc --noEmit`) across the workspace |

### App-specific (run inside `apps/platform/`)

| Script | Purpose |
|---|---|
| `pnpm dev` | Vite dev server on port 5176 |
| `pnpm build` | TypeScript + Vite production build |
| `pnpm preview` | Preview the production build |

---

## Notes

- All data is currently mocked — there is no backend yet. Axios is installed and ready for when API endpoints land.
- Pipeline Builder assets (Models, Tasks, Datasets, Metrics) persist to `localStorage` under `vision-pipeline-assets`. The store is versioned; version bumps trigger migrations.
- UI preferences (theme, sidebar state, language, timezone, date/time/number formats) persist to `localStorage` under `platform-ui`.
- The `apps/user` app was a placeholder and has been removed. The platform app is the only active frontend.
