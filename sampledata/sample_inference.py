"""
Vision AI — Inference Script Template (library style)
=====================================================

This file defines the contract every inference script in the platform must follow.
The Mac Mini Worker imports this module, calls `set_model_path()` once, then
`set_context()` once, then loops feeding RTSP frames into `run(frame)`.

Required public functions:
    set_model_path(path: str) -> None
    set_context(ctx: dict)    -> None
    run(frame: np.ndarray)    -> np.ndarray   # returns annotated frame

Optional helper (provided here, callable from run()):
    fire_event(frame, event_type: str, details: str = "")

Event flow (cloud, NOT local backend):
    1. fire_event() builds a metadata payload + encodes the frame to JPEG bytes
    2. GET  {backend_url}/agent/presigned-url?deployment_id=...&filename=...
       -> returns { presigned_url, s3_key }
    3. PUT  presigned_url with the JPEG bytes (direct S3 upload)
    4. POST {backend_url}/agent/event with metadata + image_s3_key
    All HTTP calls carry  Authorization: Bearer <agent_token>  header (token is
    supplied via the context dict so this script stays credential-free).

Author guidelines:
- Keep this file STATELESS across deployments — module globals are reset by the
  worker between deployments by reloading the module.
- Do NOT block in run(); offload network I/O to threads.
- Do NOT print secrets. The Mac worker captures stdout to log files.
"""

from __future__ import annotations

import json
import os
import threading
import time
import urllib.request
from datetime import datetime, timezone

import cv2
from ultralytics import YOLO


# ─── Module state (set once via setters before run() is called) ───────────────
_model = None
_model_path: str | None = None

_ctx: dict = {
    "deployment_id":    None,   # uuid string
    "camera_id":        None,   # uuid string
    "camera_name":      "",
    "device_name":      "",
    "channel":          0,
    "branch_id":        None,
    "org_id":           None,
    "backend_url":      "https://api.yourplatform.com",
    "agent_token":      "",     # bearer token for /agent/* endpoints
    "pipeline_id":      None,
}

# Detection / event de-bounce
_last_person_count = 0
_last_event_ts     = 0.0
EVENT_COOLDOWN_S   = 5.0


# ─── Required interface ───────────────────────────────────────────────────────

def set_model_path(path: str) -> None:
    """Load the YOLO model from a local .pt file."""
    global _model, _model_path
    _model_path = path
    if not os.path.exists(path):
        print(f"[inference] model file missing: {path}")
        _model = None
        return
    try:
        _model = YOLO(path)
        print(f"[inference] model loaded: {path}")
    except Exception as e:
        print(f"[inference] model load failed: {e}")
        _model = None


def set_context(ctx: dict) -> None:
    """Inject deployment + camera + cloud context (called once by the worker)."""
    if isinstance(ctx, dict):
        _ctx.update(ctx)
        print(
            f"[inference] context: dep={_ctx['deployment_id']} "
            f"cam={_ctx['camera_name']} ch={_ctx['channel']}"
        )


def run(frame):
    """
    Process a single RTSP frame. Must return an annotated frame (BGR ndarray).
    Called in a tight loop by the worker — keep this fast.
    """
    global _model, _last_person_count

    if _model is None or frame is None:
        return frame

    try:
        results = _model(frame, classes=[0], verbose=False)  # class 0 = person
        person_count = 0

        for r in results:
            if r.boxes is None:
                continue
            for box in r.boxes:
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                conf = float(box.conf[0])
                person_count += 1
                cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(
                    frame, f"Person {conf:.2f}",
                    (x1, max(10, y1 - 5)),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2,
                )

        cv2.putText(
            frame, f"Persons: {person_count}",
            (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 255), 2,
        )

        # Event triggers — author defines what's worth firing
        if _last_person_count == 0 and person_count > 0:
            fire_event(frame, "person_detected",
                       details=f"count={person_count}",
                       extra={"confidence": conf, "count": person_count})
        elif person_count > 0 and person_count != _last_person_count:
            fire_event(frame, "person_count_changed",
                       details=f"prev={_last_person_count} now={person_count}",
                       extra={"prev": _last_person_count, "now": person_count})

        _last_person_count = person_count
        return frame

    except Exception as e:
        print(f"[inference] run error: {e}")
        return frame


# ─── Helper: cloud event firing (presigned-URL S3 upload + /agent/event POST) ──

def fire_event(frame, event_type: str, details: str = "", extra: dict | None = None) -> None:
    """
    De-bounced. Encodes frame to JPEG, uploads to S3 via presigned URL,
    then POSTs event metadata to /agent/event. All non-blocking.
    """
    global _last_event_ts
    now = time.time()
    if now - _last_event_ts < EVENT_COOLDOWN_S:
        return
    _last_event_ts = now

    ok, buf = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 85])
    if not ok:
        return
    jpeg_bytes = buf.tobytes()

    triggered_at = datetime.now(timezone.utc).isoformat()
    filename = f"{event_type}_{int(now * 1000)}.jpg"

    payload = {
        "deployment_id": _ctx.get("deployment_id"),
        "camera_id":     _ctx.get("camera_id"),
        "event_type":    event_type,
        "triggered_at":  triggered_at,
        "metadata": {
            "details":     details,
            "pipeline_id": _ctx.get("pipeline_id"),
            "camera_name": _ctx.get("camera_name"),
            "device_name": _ctx.get("device_name"),
            "channel":     _ctx.get("channel"),
            **(extra or {}),
        },
    }

    threading.Thread(
        target=_upload_and_post,
        args=(jpeg_bytes, filename, payload),
        daemon=True,
    ).start()


def fire_alert(frame, alert_type: str, severity: str = "warning",
               title: str | None = None, message: str = "",
               extra: dict | None = None) -> None:
    """
    High-priority detection that needs human acknowledgement.
    Goes into the alerts table (status=active) until ack/resolve.
    Uses the same de-bounce + S3-snapshot upload as fire_event.
    severity: 'critical' | 'warning' | 'info'
    """
    global _last_event_ts
    now = time.time()
    if now - _last_event_ts < EVENT_COOLDOWN_S:
        return
    _last_event_ts = now

    ok, buf = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 85])
    if not ok:
        return
    jpeg_bytes = buf.tobytes()

    triggered_at = datetime.now(timezone.utc).isoformat()
    filename = f"alert_{alert_type}_{int(now * 1000)}.jpg"

    payload = {
        "deployment_id": _ctx.get("deployment_id"),
        "alert_type": alert_type,
        "severity": severity if severity in ("critical", "warning", "info") else "warning",
        "title": title or alert_type.replace("_", " ").title(),
        "message": message,
        "triggered_at": triggered_at,
        "metadata": {
            "pipeline_id": _ctx.get("pipeline_id"),
            "camera_name": _ctx.get("camera_name"),
            "device_name": _ctx.get("device_name"),
            "channel": _ctx.get("channel"),
            **(extra or {}),
        },
    }

    threading.Thread(
        target=_upload_and_post_alert,
        args=(jpeg_bytes, filename, payload),
        daemon=True,
    ).start()


def _upload_and_post_alert(jpeg_bytes: bytes, filename: str, payload: dict) -> None:
    backend = _ctx["backend_url"].rstrip("/")
    headers_auth = {"Authorization": f"Bearer {_ctx.get('agent_token', '')}"}
    try:
        url = (
            f"{backend}/agent/presigned-url"
            f"?deployment_id={payload['deployment_id']}"
            f"&filename={filename}"
        )
        req = urllib.request.Request(url, headers=headers_auth, method="GET")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        presigned_url = data["presigned_url"]
        s3_key = data["s3_key"]

        put_req = urllib.request.Request(
            presigned_url, data=jpeg_bytes, method="PUT",
            headers={"Content-Type": "image/jpeg"},
        )
        urllib.request.urlopen(put_req, timeout=10).read()

        payload["image_s3_key"] = s3_key
        body = json.dumps(payload).encode("utf-8")
        evt_req = urllib.request.Request(
            f"{backend}/agent/alert", data=body, method="POST",
            headers={**headers_auth, "Content-Type": "application/json"},
        )
        urllib.request.urlopen(evt_req, timeout=5).read()
    except Exception as e:
        print(f"[inference] alert push failed: {e}")


def _upload_and_post(jpeg_bytes: bytes, filename: str, payload: dict) -> None:
    """Background worker: presigned URL -> S3 PUT -> /agent/event POST."""
    backend = _ctx["backend_url"].rstrip("/")
    headers_auth = {"Authorization": f"Bearer {_ctx.get('agent_token', '')}"}

    try:
        # 1. Get presigned URL
        url = (
            f"{backend}/agent/presigned-url"
            f"?deployment_id={payload['deployment_id']}"
            f"&filename={filename}"
        )
        req = urllib.request.Request(url, headers=headers_auth, method="GET")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        presigned_url = data["presigned_url"]
        s3_key        = data["s3_key"]

        # 2. PUT image directly to S3
        put_req = urllib.request.Request(
            presigned_url, data=jpeg_bytes, method="PUT",
            headers={"Content-Type": "image/jpeg"},
        )
        urllib.request.urlopen(put_req, timeout=10).read()

        # 3. POST event metadata
        payload["image_s3_key"] = s3_key
        body = json.dumps(payload).encode("utf-8")
        evt_req = urllib.request.Request(
            f"{backend}/agent/event", data=body, method="POST",
            headers={**headers_auth, "Content-Type": "application/json"},
        )
        urllib.request.urlopen(evt_req, timeout=5).read()

    except Exception as e:
        print(f"[inference] event push failed: {e}")
