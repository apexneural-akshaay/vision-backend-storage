# Vision AI — Mac Mini Agent

Background Python service. One per branch. Runs 24/7 on a Mac Mini at the client's
office and is the bridge between the on-prem NVR/DVR and the cloud backend.

## What it does

```
Boot
 └─ register   →  POST /agent/register   (one-time, marks Mac active)
 ├─ heartbeat  →  POST /agent/heartbeat  (every 30s)
 ├─ discover   →  POST /agent/discover   (when a new device is added — auto-creates camera rows)
 └─ poller     →  GET  /agent/jobs       (every 10s — spawns / kills worker subprocesses)
                  Each Worker:
                    • pulls RTSP stream
                    • loads model + inference script
                    • runs detection
                    • POST /agent/event + S3 snapshot upload
```

Cloud NEVER calls the Mac. The Mac is always the initiator.

## Files

```
agent/
├── main.py              entrypoint — starts heartbeat + poller + (optional) discovery
├── config.json          server_url, secret_token, branch_id, mac_serial   (gitignored)
├── api_client.py        thin requests wrapper, attaches Authorization: Bearer
├── register.py          first-boot registration (idempotent)
├── heartbeat.py         30s heartbeat loop
├── discovery.py         probes NVR channels via RTSP, posts to /agent/discover
├── poller.py            10s job poll, manages worker subprocesses
├── worker.py            spawned per active deployment (RTSP + inference loop)
├── logs/                rolling log files
├── models_cache/        downloaded .pt files (reused across restarts)
└── scripts_cache/       downloaded inference .py files
```

## Setup (Mac Mini)

```bash
cd agent
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp config.example.json config.json
# edit config.json with the secret_token from the platform dashboard + branch_id
python main.py
```

Auto-start on boot via launchd: see `com.apexneural.visionagent.plist`.

## Discovery

When a branch admin adds a new NVR/DVR in the dashboard, the agent picks it up
on the next poll and probes channels 1..N over RTSP. For every channel that
returns a frame, it reports the channel back to the cloud — backend then
auto-creates a `camera` row.

## Logs

`logs/agent-YYYY-MM-DD.log` — rotated daily. stdout from worker subprocesses is
forwarded into the same file with the deployment_id prefixed.
