# GuardianAI — AI Service

Python + FastAPI + YOLOv8 (Ultralytics) + OpenCV. Stateless-per-request
detection service: given one frame, decide what's happening in it.

##  Folder structure

```
ai-service/
  app.py                          FastAPI app: POST /detect, GET /health
  config.py                       Env-driven config
  requirements.txt
  detection/
    yolo_detector.py               Ultralytics YOLOv8 wrapper (lazy-loaded, degrades gracefully)
    healthcare_detector.py         Person-fallen / no-movement -> medical_emergency heuristic
    women_safety_detector.py       Close-contact + high-motion -> fight/harassment/crowd heuristic
    event_classifier.py            Orchestrates all of the above into one decision
  utils/
    fire.py                        HSV color-based fire/smoke heuristic (no COCO fire class exists)
    motion.py                      Frame-differencing motion estimator (per camera)
    confidence.py                  Risk score formula, kept in sync with the Node backend
```

## Installation

```bash
cd ai-service
python -m venv .venv
.venv\Scripts\activate      # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env         # optional — sane defaults are baked in
python app.py                # or: uvicorn app:app --reload --port 8000
```

The first request that needs the YOLO model will attempt to download
`yolov8n.pt` (Ultralytics' smallest pretrained COCO model) if it isn't
already cached locally. If that download fails (no internet, sandboxed
environment, etc.) the service **does not crash** — `yolo_detector.py`
logs a warning and simply returns no object detections, so the rest of the
pipeline (fire/motion heuristics, the Node backend's rolling-confidence
logic, and `/api/demo/simulate`) keeps working for the demo.

## API

### `POST /detect`

```json
{ "image": "<base64-encoded JPEG/PNG>", "cameraId": "665f1..." }
```

```json
{
  "danger": true,
  "event": "fire",
  "confidence": 0.82,
  "riskScore": 96,
  "objectsDetected": ["fire", "smoke"],
  "motionScore": 12.4
}
```

`event` is one of: `fight`, `woman_harassment`, `road_accident`, `fire`,
`person_fallen`, `crowd_violence`, `weapon`, `running_person`,
`medical_emergency`, `unknown`.

## Honest scope notes

Some of the spec's events (women harassment, screaming, weapon) aren't
things a generic pretrained YOLOv8/COCO model can reliably detect from a
single RGB frame — COCO has no "weapon" or "fire" class, and telling
"mutual fight" apart from "one person harassing another" really needs pose
estimation, temporal tracking, and often audio. `women_safety_detector.py`
and `utils/fire.py` implement clearly-documented heuristic proxies (person
count + bounding-box overlap + frame-differencing motion, and HSV color
thresholding) that make the whole pipeline work end-to-end for a demo. For
a guaranteed, repeatable demonstration of every event type during judging,
use the Node backend's bonus `POST /api/demo/simulate` endpoint instead of
relying on the heuristics to fire correctly on a live camera.
