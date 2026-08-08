"""Fast, model-free knife-shaped object heuristic for demos.

This is intentionally conservative: it searches for elongated, compact
high-contrast contours. It is not a substitute for a weapon-trained model.
"""

import cv2
import numpy as np


def detect_knife(frame, person_boxes=None):
    """Return ``(is_knife, confidence)`` for a likely knife-shaped contour."""
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 70, 180)
    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    frame_area = frame.shape[0] * frame.shape[1]

    for contour in contours:
        area = cv2.contourArea(contour)
        x, y, width, height = cv2.boundingRect(contour)
        contour_area = max(width * height, 1)
        aspect = max(width, height) / max(min(width, height), 1)
        fill = area / contour_area
        relative_area = contour_area / frame_area

        # Reject noise and large scene edges; retain compact elongated shapes.
        if not (3.0 <= aspect <= 14.0 and 0.0003 <= relative_area <= 0.04 and fill >= 0.12):
            continue

        if person_boxes:
            near_person = any(
                x < p["bbox"][2] + width * 2 and x + width > p["bbox"][0] - width * 2
                and y < p["bbox"][3] + height * 2 and y + height > p["bbox"][1] - height * 2
                for p in person_boxes
            )
            if not near_person:
                continue

        confidence = min(0.95, 0.65 + min(aspect / 14.0, 0.25))
        return True, round(confidence, 2)

    return False, 0.0
