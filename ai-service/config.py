import os

# Centralized config, mirroring the Node backend's src/config/env.js pattern.
YOLO_MODEL_PATH = os.getenv("YOLO_MODEL_PATH", "yolov8n.pt")
YOLO_CONFIDENCE_THRESHOLD = float(os.getenv("YOLO_CONFIDENCE_THRESHOLD", "0.35"))

# How many pixels of average frame-difference per pixel counts as "high motion"
# — used by the running-person / fight / crowd-violence heuristics. "Low"
# gates the no-movement -> medical_emergency escalation.
#
# These are scene-dependent (lighting, camera auto-exposure, how far apart
# your frames are sampled) — there's no universal correct value. Every
# /detect response includes the actual "motionScore" it computed; watch a
# few real responses from your camera/lighting setup (static scene vs. a
# person actually moving) and set these two env vars to sit between them,
# rather than trusting the defaults blindly.
MOTION_HIGH_THRESHOLD = float(os.getenv("MOTION_HIGH_THRESHOLD", "22"))
MOTION_LOW_THRESHOLD = float(os.getenv("MOTION_LOW_THRESHOLD", "5"))

HOST = os.getenv("AI_SERVICE_HOST", "0.0.0.0")
PORT = int(os.getenv("AI_SERVICE_PORT", "8000"))

# Temporary presentation switch. Leave empty for normal AI detection. When
# set to "weapon", the real phone-frame upload path can be demonstrated end
# to end without a custom weapon model.
DEMO_FORCE_EVENT = os.getenv("DEMO_FORCE_EVENT", "").strip().lower()
