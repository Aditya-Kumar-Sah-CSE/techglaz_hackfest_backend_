# GuardianAI

**AI-powered Smart Emergency Detection and Response System**, focused on
**women's safety** and **healthcare** emergencies. A mobile phone camera
streams frames (standing in for CCTV in this demo) to a Node.js backend,
which asks a Python YOLOv8/OpenCV service what's happening, applies a
rolling-confidence rule before ever raising an alert, saves evidence,
auto-generates an incident report, finds the nearest available officer via
the Haversine formula, emails them, and pushes a live update to a dashboard
over Socket.IO.

## Repository layout

```
GuardianAI/
  backend/       Node.js + Express + MongoDB REST API (see backend/README.md)
  ai-service/    Python + FastAPI + YOLOv8 + OpenCV detection service (see ai-service/README.md)
```

There is no frontend yet — this build focused on a complete, production-quality
backend + AI service first, per plan. A React dashboard can be added next to
consume the documented REST + Socket.IO API.

## Quickstart

```bash
# 1. AI service
cd ai-service
python -m venv .venv && .venv\Scripts\activate
pip install -r requirements.txt
python app.py                      # -> http://localhost:8000

# 2. Backend (separate terminal)
cd backend
npm install
cp .env.example .env               # fill in MongoDB URI, Cloudinary, SMTP, etc.
npm run dev                        # -> http://localhost:5000
```

Then either:
- point a mobile client at `POST http://localhost:5000/api/frame` with a
  real camera stream, or
- use the bonus demo endpoint to see the full pipeline instantly:
  `POST /api/demo/simulate` with `{ "cameraId": "<id>", "scenario": "fire" }`.

## Feature highlights

- **Camera registry**, **officer registry**, **live dashboard stats**, **live map** of cameras + active alerts.
- **Rolling-confidence alerting**: no single frame ever triggers an alert on its own.
- **Risk Score (0–100)** blending AI confidence with event severity, not just `danger: true/false`.
- **Automatic evidence bundling**: frames from before *and* after the triggering event, captured as the camera keeps streaming — no ffmpeg dependency required.
- **Plain-English AI incident summaries** and **emergency response recommendations** (Police / Ambulance / Fire Brigade) per event type.
- **Officer acknowledgment workflow**: Accept → On the Way → Resolved (or False Alarm).
- **Women-safety and healthcare event flags** on every alert, with nearest-hospital suggestion for healthcare events.
- **Cloudinary** for all image/video storage; **email** (Nodemailer/SMTP) as the active notification channel today, with SMS/Firebase already modeled for later.
- Full **Mermaid architecture, ER, and sequence diagrams** in `backend/src/docs/`.

##  Documentation

- [`backend/README.md`](backend/README.md) — installation, env vars, design decisions
- [`backend/src/docs/API.md`](backend/src/docs/API.md) — full REST + Socket.IO reference
- [`backend/src/docs/ARCHITECTURE.md`](backend/src/docs/ARCHITECTURE.md) — Mermaid architecture diagram
- [`backend/src/docs/ER_DIAGRAM.md`](backend/src/docs/ER_DIAGRAM.md) — Mermaid ER diagram
- [`backend/src/docs/SEQUENCE_DIAGRAM.md`](backend/src/docs/SEQUENCE_DIAGRAM.md) — Mermaid sequence diagram (frame → alert)
- [`ai-service/README.md`](ai-service/README.md) — installation, API, and honest notes on detection scope

## Contributor
 - [`Ashish - Backend Developer`]