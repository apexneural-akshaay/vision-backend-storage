# Sample Data — Model Upload Test Files

Drop a YOLO `.pt` model file here (e.g. `yolov8n.pt`) and pair it with
`sample_inference.py` (already provided). These two files are what you upload
together when creating a Model in the Platform / Org dashboard.

## Files

- `sample_inference.py` — canonical inference-script template (library style).
  Every inference script the platform accepts MUST expose the same three
  functions: `set_model_path(path)`, `set_context(ctx)`, `run(frame)`.

- `yolov8n.pt` (you provide) — YOLO weights file. Any `.pt` that
  `ultralytics.YOLO()` can load works.

## Upload via UI

1. Log in to the Platform dashboard as `super_admin` (uploads as platform-wide
   model, visible to all orgs) **or** to the Org dashboard as `org_admin`
   (uploads as org-private model, visible only to your org's branches).
2. Open **Deployments** in the sidebar.
3. Click **Upload Model** -> choose `yolov8n.pt` for "Model file (.pt)" and
   `sample_inference.py` for "Inference script (.py)".
4. Fill in name + version + accuracy, submit.

The backend will:
- store the `.pt` at `s3://{bucket}/models/platform/{model_id}/{name}_v{version}.pt`
  (or `models/orgs/{org_id}/{model_id}/...` for org uploads)
- store the `.py` next to it as `..._inference.py`
- create a row in the `models` table with `visibility = 'platform' | 'org'`
- enforce unique `(name, version)` per scope — re-uploading the same version fails

## Writing your own inference script

Copy `sample_inference.py` and edit the body of `run(frame)`:
- Change `classes=[0]` to whichever YOLO class IDs you care about.
- Replace the person-counting trigger with whatever event types matter.
- Call `fire_event(frame, "<event_type>", details="...", extra={...})` where
  the event matters. Cooldown is 5s by default — tune `EVENT_COOLDOWN_S`.

The script must NOT contain credentials. The Mac worker injects
`backend_url` + `agent_token` via `set_context()`.
