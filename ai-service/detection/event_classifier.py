"""
Top-level detection orchestrator. Given a single BGR frame + the camera it
came from, decides which of the spec's event types (if any) is happening,
and returns everything the Node backend's alert pipeline needs.

Priority order matters: the most safety-critical, most reliably-detectable
signals are checked first (fire, then accidents, then weapons), then the
healthcare heuristic, then the women-safety heuristic, then generic
crowd/running fallbacks, before finally giving up with "unknown".
"""

from detection.yolo_detector import detect_objects
from detection import healthcare_detector, women_safety_detector
from utils.fire import detect_fire
from utils.knife import detect_knife
from utils.motion import compute_motion_score
from utils.confidence import compute_risk_score
from config import DEMO_FORCE_EVENT, MOTION_HIGH_THRESHOLD

VEHICLE_LABELS = {"car", "truck", "bus", "motorcycle"}
WEAPON_LABELS = {"knife", "gun", "weapon"}  # only populated if a custom-trained model provides them


def _vehicles_overlapping(vehicle_boxes, iou_threshold=0.02):
    for i in range(len(vehicle_boxes)):
        for j in range(i + 1, len(vehicle_boxes)):
            ax1, ay1, ax2, ay2 = vehicle_boxes[i]["bbox"]
            bx1, by1, bx2, by2 = vehicle_boxes[j]["bbox"]
            inter = max(0, min(ax2, bx2) - max(ax1, bx1)) * max(0, min(ay2, by2) - max(ay1, by1))
            if inter > 0:
                return True
    return False


def classify_frame(frame, camera_id):
    if DEMO_FORCE_EVENT in {"weapon", "fire", "fight", "woman_harassment"}:
        objects = {
            "weapon": ["person", "knife"],
            "fire": ["fire", "smoke"],
            "fight": ["person", "person"],
            "woman_harassment": ["person", "person"],
        }[DEMO_FORCE_EVENT]
        return {
            "danger": True,
            "event": DEMO_FORCE_EVENT,
            "confidence": 0.97,
            "riskScore": compute_risk_score(0.97, DEMO_FORCE_EVENT),
            "objectsDetected": objects,
            "motionScore": 0,
        }

    detections = detect_objects(frame)
    person_boxes = [d for d in detections if d["label"] == "person"]
    vehicle_boxes = [d for d in detections if d["label"] in VEHICLE_LABELS]
    weapon_boxes = [d for d in detections if d["label"] in WEAPON_LABELS]

    motion_score = compute_motion_score(camera_id, frame)
    is_fire, fire_confidence = detect_fire(frame)
    is_knife, knife_confidence = detect_knife(frame, person_boxes)

    event = "unknown"
    confidence = 0.2
    objects_detected = [d["label"] for d in detections]

    if is_fire and fire_confidence >= 0.25:
        event, confidence = "fire", fire_confidence
        objects_detected = ["fire", "smoke"]

    elif len(vehicle_boxes) >= 2 and _vehicles_overlapping(vehicle_boxes):
        event = "road_accident"
        confidence = max(v["confidence"] for v in vehicle_boxes)
        objects_detected = [v["label"] for v in vehicle_boxes]

    elif weapon_boxes:
        event = "weapon"
        confidence = max(w["confidence"] for w in weapon_boxes)
        objects_detected = [w["label"] for w in weapon_boxes]

    elif is_knife and knife_confidence >= 0.25:
        event, confidence = "weapon", knife_confidence
        objects_detected = ["person", "knife(heuristic)"]

    else:
        healthcare_result = healthcare_detector.evaluate(person_boxes, motion_score)
        women_safety_result = women_safety_detector.evaluate(person_boxes, motion_score)

        if healthcare_result:
            event, confidence, objects_detected = healthcare_result
        elif women_safety_result:
            event, confidence, objects_detected = women_safety_result
        elif len(person_boxes) == 1 and motion_score >= MOTION_HIGH_THRESHOLD * 1.5:
            event = "running_person"
            confidence = person_boxes[0]["confidence"]
            objects_detected = ["person(running)"]
        elif person_boxes:
            objects_detected = [f"person x{len(person_boxes)}"]

    risk_score = compute_risk_score(confidence, event)

    return {
        "danger": event != "unknown",
        "event": event,
        "confidence": round(confidence, 4),
        "riskScore": risk_score,
        "objectsDetected": objects_detected,
        "motionScore": round(motion_score, 2),
    }
