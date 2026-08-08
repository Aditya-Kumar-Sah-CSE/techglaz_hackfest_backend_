"""
Color/heuristic-based fire & smoke detection.

COCO (what YOLOv8's pretrained weights know) has no "fire" or "smoke" class,
so object detection alone can't see it. This uses the classic OpenCV
approach: threshold for fire-colored (orange/red/yellow, high-brightness)
regions in HSV space, and flag fire if enough of the frame matches.
It's a heuristic, not a trained model — good enough for a demo, and cheap
enough to run on every frame regardless of GPU availability.
"""

import cv2
import numpy as np

# Fire tends to sit in the red-orange-yellow hue range with high saturation/value.
_LOWER_FIRE = np.array([0, 70, 150], dtype=np.uint8)
_UPPER_FIRE = np.array([40, 255, 255], dtype=np.uint8)

# A lighter flame may occupy only a small part of a phone frame. The backend
# still requires four consecutive high-confidence frames, so this lower
# per-frame area threshold does not by itself create an alert.
FIRE_PIXEL_RATIO_THRESHOLD = 0.015  # >=1.5% of frame matching fire-color


def detect_fire(frame):
    """
    Returns (is_fire: bool, confidence: float) where confidence is the
    fraction of frame pixels matching the fire color profile, scaled up.
    """
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    mask = cv2.inRange(hsv, _LOWER_FIRE, _UPPER_FIRE)

    # The hottest part of a flame is often pale yellow/white and therefore has
    # low saturation. Include warm, very bright pixels without treating all
    # white objects as fire.
    warm_bright = cv2.inRange(
        hsv,
        np.array([0, 20, 220], dtype=np.uint8),
        np.array([45, 180, 255], dtype=np.uint8),
    )
    mask = cv2.bitwise_or(mask, warm_bright)

    fire_pixel_ratio = float(np.count_nonzero(mask)) / mask.size
    is_fire = fire_pixel_ratio >= FIRE_PIXEL_RATIO_THRESHOLD

    # Scale ratio into a believable confidence band so a bare-minimum match
    # doesn't report 100% confidence.
    confidence = min(0.99, fire_pixel_ratio / (FIRE_PIXEL_RATIO_THRESHOLD * 3))

    return is_fire, round(confidence, 2)
