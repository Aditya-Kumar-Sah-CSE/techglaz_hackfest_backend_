"""
GuardianAI AI Service — Python + FastAPI + YOLOv8 + OpenCV.

Single responsibility: given one frame, decide what (if anything) dangerous
is happening in it, and hand back a structured result. All the "should this
trigger an alert" rolling-confidence logic intentionally lives on the Node
backend (src/ai/confidenceBuffer.js) — this service is stateless per request
except for the small per-camera motion/YOLO caches needed for heuristics.
"""

import base64
import logging

import cv2
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from detection.event_classifier import classify_frame
import config

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("guardianai.ai-service")

app = FastAPI(title="GuardianAI AI Service", version="1.0.0")


class FrameRequest(BaseModel):
    image: str  # base64-encoded JPEG/PNG
    cameraId: str = "unknown"


class DetectionResponse(BaseModel):
    danger: bool
    event: str
    confidence: float
    riskScore: int
    objectsDetected: list[str]
    motionScore: float


def _decode_frame(image_b64: str):
    try:
        raw_bytes = base64.b64decode(image_b64)
        np_arr = np.frombuffer(raw_bytes, dtype=np.uint8)
        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=400, detail=f"Invalid base64 image: {exc}") from exc

    if frame is None:
        raise HTTPException(status_code=400, detail="Could not decode image data")

    return frame


@app.get("/health")
def health():
    return {"status": "ok", "service": "guardianai-ai-service"}


@app.post("/detect", response_model=DetectionResponse)
def detect(payload: FrameRequest):
    frame = _decode_frame(payload.image)
    result = classify_frame(frame, payload.cameraId)
    logger.info("camera=%s event=%s confidence=%.2f risk=%d", payload.cameraId, result["event"], result["confidence"], result["riskScore"])
    return result


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app:app", host=config.HOST, port=config.PORT, reload=True)
