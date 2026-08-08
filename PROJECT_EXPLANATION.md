# GuardianAI: Complete Project Explanation

## What this project is

GuardianAI is an AI-powered emergency detection and response backend for women's safety and healthcare emergencies. A mobile phone can act as a CCTV camera by repeatedly sending frames. The Node.js backend asks a Python AI service what is happening, waits for repeated high-confidence evidence, then creates an alert, evidence bundle, incident report, responder notification, and live dashboard update.

```text
Camera/mobile phone -> Node.js backend -> Python AI service
                                      -> rolling confidence check
                                      -> Alert + Evidence + Incident
                                      -> officer notification + Socket.IO update
```

There is currently no frontend in the repository. A dashboard can consume the REST APIs and Socket.IO events documented in `backend/src/docs/API.md`.

## Repository structure

```text
GuardianAI/
├── backend/                 Node.js API and emergency-response workflow
│   ├── src/app.js            Express middleware and routes
│   ├── src/server.js         Database, HTTP server, Socket.IO, scheduled jobs
│   ├── src/routes/           URL definitions
│   ├── src/controllers/      Request/response layer
│   ├── src/services/         Main business logic
│   ├── src/repositories/     MongoDB data-access layer
│   ├── src/models/            Mongoose schemas
│   ├── src/ai/                AI client, confidence buffer, frame buffer
│   ├── src/jobs/              Cleanup and stale-camera jobs
│   └── src/docs/              API and Mermaid diagrams
└── ai-service/              Python FastAPI detection service
    ├── app.py                /health and /detect endpoints
    ├── detection/            YOLO and event-specific detectors
    └── utils/                Fire, motion, and risk-score helpers
```

## Backend responsibilities

The backend uses Node.js, Express, MongoDB/Mongoose, Socket.IO, JWT, Multer, Axios, Cloudinary, Nodemailer, Joi, Winston, and node-cron.

`src/server.js` loads configuration, connects to MongoDB, starts HTTP and Socket.IO, and starts scheduled jobs. `src/app.js` configures CORS, parsing, logging, health checking, routes, and error handling. Controllers handle HTTP; services contain business logic; repositories contain MongoDB access; models define schemas.

Main API areas under `http://localhost:5000/api` are auth, cameras, frame ingestion, alerts, evidence, officers, notifications, dashboard, incidents, and the repeatable demo endpoint. Protected routes use `Authorization: Bearer <JWT>`.

## Real frame pipeline

`POST /api/frame` accepts a multipart `frame` image and `cameraId`. `frame.service.js` verifies the camera, sends the bytes to Python, uploads the image to Cloudinary, stores it in an in-memory frame buffer, appends it to an active evidence capture, marks the camera online, and passes the AI result to `alert.service.js`.

## Rolling-confidence protection

GuardianAI never creates an alert from one noisy frame. `confidenceBuffer.js` stores recent confidence values per camera/event. By default, four readings must average at least `0.90`; a cooldown prevents duplicates. Configure this with `CONFIDENCE_WINDOW_SIZE`, `ALERT_CONFIDENCE_THRESHOLD`, and `EVIDENCE_CLIP_WINDOW_SECONDS`.

When the threshold is reached, the backend calculates a 0–100 risk score and severity, adds women-safety/healthcare flags, creates an `Alert`, gathers pre/post-event evidence, creates an `Incident`, finds the nearest available officer using Haversine distance, sends email when configured, stores a notification audit record, and emits `alert:new` plus `dashboard:refresh`. Officer status supports acknowledged, on_the_way, resolved, and false_alarm; updates emit `alert:updated`.

## Evidence and data models

The frame buffer avoids requiring ffmpeg: recent frame URLs become pre-event evidence, and frames arriving during the capture window become post-event evidence. Cloudinary is intended for permanent storage.

Models are `User`, `Camera`, `Officer`, `Alert`, `Evidence`, `Incident`, and `Notification`. There is no Hospital collection; healthcare suggestions use a static fixture in `hospital.service.js` and can later be replaced by a real integration.

## AI service

The Python FastAPI service exposes `GET /health` and `POST /detect`. It uses Ultraanalytics YOLOv8, OpenCV, NumPy, and event-specific heuristics. `yolo_detector.py` handles generic objects; healthcare detection covers fallen/low-movement people; women-safety detection uses person count, overlap, and motion; `utils/fire.py` uses HSV color heuristics; `utils/motion.py` estimates frame differences; and `utils/confidence.py` calculates risk.

The service lazily loads `yolov8n.pt` and degrades gracefully if it cannot download the model. Generic COCO YOLO is not a specialist model for weapons, harassment, screaming, or fire, so those detections are heuristic. Use `/api/demo/simulate` for a guaranteed presentation.

## Setup

Configure ` GuardianAI/backend/.env` from `.env.example` with MongoDB, JWT, AI service, optional Cloudinary, and optional SMTP settings. Never commit real secrets.

```powershell
cd GuardianAI\ai-service
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

In another terminal:

```powershell
cd GuardianAI\backend
npm install
npm run dev
```

Health checks are `http://localhost:8000/health` and `http://localhost:5000/health`. See `backend/src/docs/API.md`, `ARCHITECTURE.md`, `ER_DIAGRAM.md`, and `SEQUENCE_DIAGRAM.md` for the detailed API and diagrams.
