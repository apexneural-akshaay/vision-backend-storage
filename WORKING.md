# Vision AI Platform — How It Works (Simple Guide)

Read this if you've never seen this project before. No tech background needed.

---

## What is this project?

A platform that watches **security cameras** at a customer's office and uses **AI** to spot things — like a person without a helmet, smoke, an unauthorized vehicle. When the AI sees something, it sends an alert to a dashboard.

It has 3 parts that talk to each other:

```
   ┌─────────────────────────────────────────────┐
   │  YOUR CLOUD SERVER                          │
   │                                             │
   │   ┌───────────────┐    ┌───────────────┐    │
   │   │   BACKEND     │    │   FRONTEND    │    │
   │   │  (the brain)  │←──→│   (the UI)    │    │
   │   └───────┬───────┘    └───────────────┘    │
   │           │                                 │
   │           │  internet                       │
   └───────────┼─────────────────────────────────┘
               │
               ▼
   ┌─────────────────────────────────────────────┐
   │  CUSTOMER'S OFFICE                          │
   │                                             │
   │   ┌─────────────┐                           │
   │   │  MAC MINI   │ ← runs AI on cameras      │
   │   │   AGENT     │                           │
   │   └──────┬──────┘                           │
   │          │ local network                    │
   │          ▼                                  │
   │   ┌─────────────┐    ┌─────────────┐        │
   │   │     NVR     │ →  │   CAMERAS   │        │
   │   └─────────────┘    └─────────────┘        │
   └─────────────────────────────────────────────┘
```

| Part | What it does | Where it runs |
|---|---|---|
| **Backend** | The "brain" — stores everything, controls who can do what | Your cloud server |
| **Frontend** | The website where people log in and click things | Your cloud server (browser) |
| **Mac Mini Agent** | A small Python program that watches the cameras and runs AI | At the customer's office |

---

## Who uses it? (4 types of people)

| Person | What they do |
|---|---|
| **Super admin** (you) | Creates customer accounts, approves new branches, ships Mac Minis |
| **Org admin** (customer's manager) | Manages their branches and adds staff |
| **Branch admin** (staff at one branch) | Adds NVRs/cameras, picks which AI to run |
| **Branch viewer** | Just looks at events and alerts |

---

## How does it work end-to-end?

Imagine "Acme Retail" wants AI cameras at their Mumbai store.

### Step 1 — You create their account
You log in as **super admin** → click "Create Org" → fill in:
- Organization name (Acme Retail)
- A short URL name (acme-retail)
- The name and email of their first manager

The system **automatically**:
- Creates the org
- Creates that manager as the first **org admin**
- Generates a temporary password
- Emails it to them

> **Why combined?** An org with no admin is useless, so we set both up together.

### Step 2 — Their manager logs in
The manager (org admin) gets the email, logs in, sets a new password, and lands on their dashboard.

### Step 3 — Manager creates their branch
They click "Create Branch" → "Mumbai HQ", their address, their timezone.

The branch is created in **"pending"** state — they can't use it yet.

### Step 4 — You approve the branch
You log in as super admin → see the pending branch → click **Approve**. ✅

### Step 5 — You issue a Mac Mini token
On the same page, click **"Issue Mac Token"** for that branch.

A modal pops up with:
- The **secret token** (a long random code)
- The **Branch UUID**
- A **ready-made `config.json`** you can copy with one click

> ⚠️ Token is shown ONCE. Copy it now.

### Step 6 — You set up the Mac Mini
You take a Mac Mini computer, install the agent code on it, paste the `config.json` you just copied, and ship it to the customer's office.

When the customer plugs it in, it starts itself and **automatically connects** to your backend using the token. No setup needed at their end.

### Step 7 — Manager adds branch staff
The manager creates a **branch admin** (the local person at Mumbai HQ who knows the cameras). They get an email + temp password too.

### Step 8 — Branch admin logs in & adds NVR
The local person logs in, goes to "NVR / DVR", clicks **Add Device**, fills in:
- IP address of the NVR (e.g. `192.168.1.10`)
- Username and password to access it

> 🔒 The password is **encrypted** in our database — nobody can read it.

### Step 9 — Mac Mini auto-discovers cameras ✨
The Mac Mini asks the backend "what devices do I need to watch?" → backend replies "this NVR at 192.168.1.10". The Mac Mini **probes channels 1 to 16** on that NVR. For every channel that returns video, it tells the backend "channel X works".

The backend then **automatically creates camera rows**. The branch admin refreshes the dashboard and **all cameras appear by themselves**.

> ⚡ For a single standalone IP camera (no NVR), they pick **Type: RTSP** and just paste the RTSP URL. One camera created instantly, no probing.

### Step 10 — Someone uploads an AI model
Either you (super admin) or the customer (org admin) uploads:
- A `.pt` file (the AI model — like YOLOv8)
- A `.py` file (a small Python script that says what to detect)

You also pick a **plan tier**:
- `basic` — all customers can use it
- `advanced` — only advanced+custom plan customers
- `custom` — only one specific customer

Customer-uploaded models are **always private to that customer**.

### Step 11 — Branch admin deploys the model on a camera
"Run YOLO Person Detector on Entrance Camera" → click Start.

### Step 12 — Mac Mini picks it up (within 10 seconds)
The Mac Mini polls every 10s asking "anything new?". When it sees the new deployment:
- Downloads the AI model
- Downloads the inference script
- Opens the camera's video stream
- Starts running AI on every Nth frame

### Step 13 — When the AI detects something
The script captures a snapshot, uploads it to S3 (cloud storage), and tells the backend "I saw a person at 10:23 AM, here's the photo".

There are **two types** of detections:
- **Event** — low priority ("a person was detected")
- **Alert** — high priority, needs human action ("worker without helmet — CRITICAL")

### Step 14 — Everyone sees it on their dashboard
- **Branch admin** sees events and alerts for their branch
- **Org admin** sees everything across all their branches
- **You (super admin)** see everything across all customers

For each event, you can:
- View the snapshot photo
- Mark it ✅ correct or ❌ wrong (helps train the AI later)

For each alert, you can:
- Acknowledge it (someone is on it)
- Resolve it (problem is fixed)

### Step 15 — The system watches itself
Every minute the backend checks:
- Are all Mac Minis still alive? (heartbeat in last 90 seconds?)
- Are NVRs still reachable?

If not, the dashboard shows them as 🔴 offline.

Every day the backend deletes old events and snapshots (default: keep 30 days).

Every action (creating users, deploying models, etc.) is logged in an **audit log** so you can see who did what.

---

## In one breath

> Super admin creates an org and its first admin in one click. Org admin creates a branch (which super admin approves). Super admin issues a Mac token and ships a Mac Mini to the customer. Branch admin adds the NVR. Mac auto-finds all cameras. Someone uploads an AI model. Branch admin runs it on a camera. AI detects things → snapshots upload → events appear on every dashboard. Everything is logged and old data auto-deletes.

---

# 📦 What's in this folder?

```
Vision-Project/
├── visionai-platform/          ← Backend + Frontend (one big folder)
│   └── apps/
│       ├── backend/            ← The brain (NestJS, port 3001)
│       └── platform/           ← The website (React, port 5176)
│
├── agent/                      ← Mac Mini program (Python, runs at customer)
│
├── sampledata/                 ← Sample AI model + script for testing
│   ├── yolov8n.pt              (the AI model)
│   └── sample_inference.py     (the script telling it what to detect)
│
├── WORKING.md                  ← This file
├── API_SPEC_STATUS.md          ← What endpoints are built vs the spec
└── claude.md                   ← Original project blueprint
```

---

# 🚀 How to run the project (3 things to start)

You need **3 separate terminals** open. Each runs one piece.

## Before you start (one-time setup)

You need:
- **Node.js** version 20 or newer ([download](https://nodejs.org/))
- **pnpm** — install with `npm install -g pnpm`
- **Python** 3.10 to 3.12 ([download](https://python.org/))
- **PostgreSQL** database running somewhere
- An **AWS S3** bucket (or compatible like MinIO)
- An **email account** for SMTP (Gmail with app password works for testing)

---

## Terminal 1 — Start the Backend (the brain)

```bash
cd visionai-platform
pnpm install
```

Create a file at `apps/backend/.env` with these values (replace with yours):

```env
# Database
DATABASE_URL=postgres://user:password@host:5432/visiondb

# JWT secret (just a long random string)
JWT_SECRET=replace-with-any-long-random-string

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
S3_BUCKET=your-bucket-name

# Encryption key for device passwords (must be 64 hex characters = 32 bytes)
ENCRYPTION_KEY=64-hex-character-random-string-goes-here-1234567890abcdef

# Email (Gmail SMTP works)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=you@gmail.com
SMTP_PASSWORD=your-gmail-app-password
SMTP_FROM=you@gmail.com

# Frontend URL
FRONTEND_URL=http://localhost:5176

# Plan prices (change to anything you want)
PLAN_PRICE_BASIC=49
PLAN_PRICE_ADVANCED=199
PLAN_PRICE_CUSTOM=999
PLAN_CURRENCY=USD

# How many days to keep old events
RETENTION_DAYS=30
```

**Set up the database** (only the FIRST time, or when you want to wipe everything and start fresh):

```bash
cd apps/backend
npx ts-node src/migrations/reset-and-migrate.ts
```

This creates all tables and a default super admin:
- **Email:** `admin@apexneural.com`
- **Password:** `ChangeMe@123`

To change that default password later:
```bash
npx ts-node src/migrations/reset-super-admin-password.ts "MyNewPassword123"
```

**Start the backend:**

```bash
pnpm dev
```

You should see:
```
Backend running on http://localhost:3001
Swagger UI:      http://localhost:3001/docs
```

✅ Leave this terminal running.

---

## Terminal 2 — Start the Frontend (the website)

In a **new terminal**:

```bash
cd visionai-platform
pnpm dev
```

You should see something like:
```
VITE ready in 800ms
Local: http://localhost:5176/
```

Open **`http://localhost:5176/login`** in your browser.

Login with:
- **Email:** `admin@apexneural.com`
- **Password:** `ChangeMe@123` (or whatever you set)

✅ Leave this terminal running too.

---

## Terminal 3 — Start the Mac Mini Agent

This is the part that runs at the customer's office. For testing, you can run it on your own laptop.

### First, get a token from the dashboard

1. In the browser, login as super admin
2. Go to **Access Control → Branch Approvals** tab
3. (You'll need to first create an org with admin → org admin creates a branch → you approve it. Use the workflow described above.)
4. On the approved branch, click **"Issue Mac token"**
5. A modal opens. Click **"Copy full config.json"**

### Then set up the agent

In a **new terminal**:

```bash
cd agent

# First-time setup
python3 -m venv .venv

# Activate the virtual environment:
# On Mac/Linux:
source .venv/bin/activate
# On Windows:
.venv\Scripts\Activate.ps1

# Install dependencies (takes 2-3 minutes — ultralytics is big)
pip install -r requirements.txt
```

### Configure it

Open `agent/config.json` (create from template if it doesn't exist):

```bash
cp config.example.json config.json
```

Now **paste the `config.json` content you copied** from the dashboard. It should look like:

```json
{
  "server_url": "http://localhost:3001",
  "secret_token": "long-hex-string-from-dashboard",
  "branch_id": "uuid-from-dashboard",
  "mac_serial": "TEST-MACHINE-001",
  "agent_version": "1.0.0",
  "heartbeat_interval_s": 30,
  "poll_interval_s": 10
}
```

> 💡 You can change `mac_serial` to **anything you want** — it's just a label (e.g. `"MY-LAPTOP"`).

> 💡 If your backend is on a different computer than the Mac, change `server_url` to your backend's network IP (like `http://192.168.1.5:3001`).

### Run it

```bash
python main.py
```

You should see:
```
Vision AI Mac Agent starting | branch=...
registered branch=... ip=...
poller starting interval=10s
```

Within 30 seconds, the **Mac Agent widget** on the Branch Devices page in your browser will turn 🟢 **online**.

✅ Leave this terminal running too.

---

## 📋 Quick reference

| Service | URL | Default login |
|---|---|---|
| Backend API | http://localhost:3001 | — |
| API documentation (Swagger) | http://localhost:3001/docs | — |
| Frontend website | http://localhost:5176 | admin@apexneural.com / ChangeMe@123 |

| Terminal | What runs | Command |
|---|---|---|
| 1 | Backend | `cd visionai-platform && pnpm dev` (it runs the backend on the dev:backend filter — adjust if needed) |
| 2 | Frontend | `cd visionai-platform && pnpm dev` |
| 3 | Mac agent | `cd agent && python main.py` |

> 💡 If you have one root command for backend, use `pnpm dev:backend` from the monorepo root instead.

---

## 🔑 Common tasks (cheat sheet)

### Forgot password
On the login page → click **"Forgot password?"** → enter email → check inbox for new temp password → log in → forced to set a new one.

### Mac Mini got lost or replaced
Super admin → **Access Control → Branch Approvals** → find the branch → click **Regenerate** → confirm. The old token instantly stops working. Copy the new `config.json` and update the new Mac.

### Add another customer
Super admin → **Create Org** → fill in 4 fields (org name, slug, admin name, admin email) → done. Customer gets the email automatically.

### See all alerts that need attention
Branch admin → **Branch Alerts** page → status filter set to "active" → these need to be acknowledged or resolved.

### See who did what (audit)
Any logged-in user → **Settings → Audit Log**. Shows every action with who, when, IP address.

### Change the AI retention period
Edit `apps/backend/.env` → change `RETENTION_DAYS=30` to any number → restart the backend. Old events get auto-deleted on the next daily sweep.

---

## ⚠️ Common problems & fixes

| Problem | Fix |
|---|---|
| Backend won't start, says "column does not exist" | DB schema is old. Run: `npx ts-node src/migrations/reset-and-migrate.ts` (⚠️ **wipes data**) |
| Login says "Invalid credentials" | Reset super_admin password: `npx ts-node src/migrations/reset-super-admin-password.ts "NewPass"` |
| Mac agent says 401 Unauthorized | The token in `config.json` is wrong. Get a fresh one from the dashboard. |
| Mac agent shows offline after 90s | Backend can't reach you, OR firewall blocking. Check `server_url` in `config.json`. |
| `pip install` fails on opencv | Use Python 3.10–3.12 (not 3.13). |
| Cameras don't auto-appear after adding NVR | Mac agent probes every 5 minutes. Wait, or check Mac terminal logs for connection errors. |
| Forgot password email never arrives | Check spam folder, then check your `.env` SMTP credentials. |

---

## 🎯 What this platform can do (high level)

✅ Multi-customer (each customer's data is fully isolated)
✅ Multi-branch per customer (Mumbai, Delhi, Chennai…)
✅ One Mac Mini per branch
✅ Auto-discovers all cameras on an NVR
✅ Run any YOLOv8 model on any camera
✅ Detects events (low priority) and alerts (high priority needing action)
✅ Alerts can be acknowledged and resolved
✅ Snapshots saved to AWS S3 automatically
✅ Customers get their own branding (logo, color) on advanced/custom plans
✅ Plan tiers (basic / advanced / custom) with env-driven pricing
✅ Webhooks fire when events happen (for Slack, Zapier, etc.)
✅ Audit log of every change
✅ Auto-cleanup of old data
✅ Email notifications for new users, password resets

That's it. The platform is ready to use.
