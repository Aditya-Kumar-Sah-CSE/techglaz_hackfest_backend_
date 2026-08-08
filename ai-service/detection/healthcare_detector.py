"""
Healthcare event heuristics (spec section 11): a person whose bounding box
looks "lying down" (wider than tall) is flagged as person_fallen; if there's
also no meaningful motion in the frame (nobody moving to help / the person
themself isn't moving), it's escalated to a full medical_emergency.
"""

from config import MOTION_LOW_THRESHOLD

# 1.3 used to catch ordinary standing people at a slight camera angle or
# partially out of frame — a genuinely fallen/lying-down person's box is much
# more clearly wider than tall than that.
FALLEN_ASPECT_RATIO = 1.8

MIN_PERSON_CONFIDENCE = 0.5


def _is_fallen_box(bbox):
    x1, y1, x2, y2 = bbox
    width = x2 - x1
    height = max(y2 - y1, 1e-6)
    return (width / height) >= FALLEN_ASPECT_RATIO


def evaluate(person_boxes, motion_score):
    """
    Returns (event, confidence, objects_detected) or None if no healthcare
    event is indicated.
    """
    confident_boxes = [p for p in person_boxes if p["confidence"] >= MIN_PERSON_CONFIDENCE]
    fallen = [p for p in confident_boxes if _is_fallen_box(p["bbox"])]
    if not fallen:
        return None

    best = max(fallen, key=lambda p: p["confidence"])
    objects_detected = [f"person(fallen) {round(best['confidence'], 2)}"]

    if motion_score < MOTION_LOW_THRESHOLD:
        return "medical_emergency", best["confidence"], objects_detected

    return "person_fallen", best["confidence"], objects_detected
