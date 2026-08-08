# GuardianAI — Backend

Node.js + Express + MongoDB backend for GuardianAI, an AI-powered Smart
Emergency Detection and Response System focused on **women's safety** and
**healthcare** emergencies. It ingests a continuous stream of camera frames
(from a mobile phone in this demo, standing in for CCTV), asks a Python
YOLO/OpenCV service what's in each frame, applies a rolling-confidence rule
before ever raising an alert, then persists evidence, generates an incident
report, notifies the nearest officer by email, and pushes a live update to
the dashboard over Socket.IO.

## Tech stack

Node.js, Express, MongoDB/Mongoose, Socket.IO, JWT, Multer, Axios, Cloudinary,
Nodemailer, Joi, Winston, node-cron.

## Folder structure

```
backend/
  src/
    config/        env, db, cloudinary, mailer, logger
    controllers/    thin req/res handlers
    routes/         Express routers, one per resource + index.js
    middlewares/    auth, validate, upload (multer), error, asyncHandler
    models/         Mongoose schemas
    services/       business logic (the "brain" of the app)
    repositories/    Mongoose data access, one per model
    utils/          ApiError, ApiResponse, constants, haversine, riskScore, incident numbers
    socket/         Socket.IO server setup
    ai/             aiClient (calls the Python service), confidenceBuffer, frameBuffer
    uploads/        (unused placeholder — frames are streamed to Cloudinary, not disk)
    logs/           Winston log files
    jobs/           node-cron jobs (evidence clip GC, stale-camera sweep)
    helpers/        responseHelper, dateHelper, summaryHelper, recommendationHelper
    validators/      Joi schemas per resource
    docs/           API.md, ARCHITECTURE.md, ER_DIAGRAM.md, SEQUENCE_DIAGRAM.md
    app.js          Express app (middleware + routes)
    server.js       Entry point (DB connect, HTTP server, Socket.IO, cron jobs)
```

## Installation

```bash
cd backend
npm install
cp .env.example .env   # then fill in your own values
npm run dev             # nodemon, or: npm start
```

MongoDB must be reachable at `MONGO_URI`. The Python AI service (see
`../ai-service`) should be running at `AI_SERVICE_URL` for `/api/frame` to
return real detections — everything else (cameras, officers, dashboard,
`/api/demo/simulate`) works without it.

## Environment variables

See [`.env.example`](.env.example) for the full, commented list. Highlights:

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Auth token signing |
| `AI_SERVICE_URL` | Where the Python FastAPI service is running |
| `CLOUDINARY_*` | Image/video upload storage |
| `SMTP_*`, `MAIL_FROM`, `ALERT_FALLBACK_EMAIL` | Alert email delivery (primary notification channel for now) |
| `CONFIDENCE_WINDOW_SIZE` | How many recent frames feed the rolling average (default 4) |
| `ALERT_CONFIDENCE_THRESHOLD` | Rolling average required to raise an Alert (default 0.90) |
| `EVIDENCE_CLIP_WINDOW_SECONDS` | Seconds of frames captured before/after an event (default 10) |

## Key design decisions

- **Rolling confidence, not single-frame alerts.** `src/ai/confidenceBuffer.js`
  keeps the last N confidence readings per camera; an Alert is only created
  once their average clears the threshold, matching the spec's
  60% → 82% → 91% → 95% example.
- **Evidence clips without ffmpeg.** Because the "camera" is really a phone
  repeatedly `POST`ing frames, `src/ai/frameBuffer.js` keeps a rolling buffer
  of recent frame URLs per camera. When an alert fires, whatever frames
  fall in the configured window *before* the trigger are pulled straight
  from that buffer, and a capture window is opened so frames arriving in the
  next N seconds are appended as `postEventFrames` automatically
  (`src/services/evidence.service.js`). A real video file from the client is
  still accepted via the `videoClip`/`video` fields if you have one.
- **Risk Score (0-100), not just `danger: true/false`.** `src/utils/riskScore.js`
  blends the AI's confidence with how inherently dangerous the event type is,
  so e.g. a 70%-confidence fire still outranks a 95%-confidence running person.
- **Email is the active notification channel** (`src/services/notification.service.js`,
  `src/services/email.service.js`), with the `Notification` model's channel
  enum already including `sms`/`firebase` for later.
- **No Hospital collection.** The spec's schema list doesn't include one, so
  "suggest nearest hospital" (healthcare events) uses a small static fixture
  list in `src/services/hospital.service.js` — swap for a real collection
  if you need one.

See `src/docs/API.md`, `src/docs/ARCHITECTURE.md`, `src/docs/ER_DIAGRAM.md`
and `src/docs/SEQUENCE_DIAGRAM.md` for full API reference and diagrams.
