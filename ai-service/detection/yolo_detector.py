"""
Thin wrapper around an Ultralytics YOLOv8 model.

Loaded lazily (on first request) and cached for the lifetime of the process.
If the model weights can't be loaded (no internet on first run to fetch
`yolov8n.pt`, no ultralytics installed, etc.) detection degrades gracefully
to an empty result instead of crashing the whole AI service — the rest of
the pipeline (fire/motion heuristics) still runs, and callers just see lower
confidence / an "unknown" event.
"""

import logging

from config import YOLO_MODEL_PATH, YOLO_CONFIDENCE_THRESHOLD

logger = logging.getLogger("guardianai.yolo")

_model = None
_model_load_failed = False


def _get_model():
    global _model, _model_load_failed

    if _model is not None or _model_load_failed:
        return _model

    try:
        from ultralytics import YOLO

        _model = YOLO(YOLO_MODEL_PATH)
        logger.info("Loaded YOLO model from %s", YOLO_MODEL_PATH)
    except Exception as exc:  # noqa: BLE001 - any load failure should degrade, not crash
        logger.warning("Could not load YOLO model (%s) — detections will be empty.", exc)
        _model_load_failed = True
        _model = None

    return _model


def detect_objects(frame):
    """
    Runs YOLOv8 inference on a BGR numpy frame.

    Returns a list of { "label": str, "confidence": float, "bbox": [x1,y1,x2,y2] }.
    """
    model = _get_model()
    if model is None:
        return []

    results = model.predict(frame, verbose=False, conf=YOLO_CONFIDENCE_THRESHOLD)
    detections = []

    for result in results:
        names = result.names
        for box in result.boxes:
            label = names.get(int(box.cls[0]), "unknown")
            confidence = float(box.conf[0])
            x1, y1, x2, y2 = [float(v) for v in box.xyxy[0]]
            detections.append({"label": label, "confidence": confidence, "bbox": [x1, y1, x2, y2]})

    return detections
