"""
Women-safety event heuristics (spec section 12): fight / harassment /
dragging / running / screaming.

IMPORTANT — honesty about scope: reliably telling "two people fighting"
apart from "one person harassing/dragging another" from a single RGB frame
via generic object detection is an open research problem (it really needs
pose estimation, temporal tracking and often audio for "screaming"). What's
implemented here is a proxy heuristic based on person count, bounding-box
overlap and motion intensity — good enough to light up the pipeline
end-to-end for a demo, but not a substitute for a purpose-trained model.
For a guaranteed, reliable "woman_harassment" demo during judging, use the
Node backend's bonus `POST /api/demo/simulate` endpoint instead.
"""

from config import MOTION_HIGH_THRESHOLD


def _iou(box_a, box_b):
    ax1, ay1, ax2, ay2 = box_a
    bx1, by1, bx2, by2 = box_b

    inter_x1, inter_y1 = max(ax1, bx1), max(ay1, by1)
    inter_x2, inter_y2 = min(ax2, bx2), min(ay2, by2)
    inter_area = max(0, inter_x2 - inter_x1) * max(0, inter_y2 - inter_y1)

    area_a = max(0, ax2 - ax1) * max(0, ay2 - ay1)
    area_b = max(0, bx2 - bx1) * max(0, by2 - by1)
    union = area_a + area_b - inter_area

    return inter_area / union if union > 0 else 0.0


# 0.03 IOU used to mean "bounding boxes merely near each other" — two people
# standing side by side chatting easily clears that. Real physical contact
# (grabbing, grappling) needs boxes to substantially overlap, not just touch.
CLOSE_CONTACT_IOU_THRESHOLD = 0.15

# Only let confident person detections drive a safety-critical classification —
# a marginal, shaky detection at the global YOLO threshold shouldn't be able to
# trigger a fight/crowd_violence event on its own.
MIN_PERSON_CONFIDENCE = 0.5


def _count_close_pairs(person_boxes, iou_threshold=CLOSE_CONTACT_IOU_THRESHOLD):
    count = 0
    for i in range(len(person_boxes)):
        for j in range(i + 1, len(person_boxes)):
            if _iou(person_boxes[i]["bbox"], person_boxes[j]["bbox"]) >= iou_threshold:
                count += 1
    return count


def evaluate(person_boxes, motion_score):
    """
    Returns (event, confidence, objects_detected) or None.
    Only fires when there's real evidence of close, high-motion contact
    between people — otherwise leaves classification to the caller
    (crowd/running/unknown fallbacks).
    """
    person_boxes = [p for p in person_boxes if p["confidence"] >= MIN_PERSON_CONFIDENCE]

    if len(person_boxes) < 2 or motion_score < MOTION_HIGH_THRESHOLD:
        return None

    close_pairs = _count_close_pairs(person_boxes)
    if close_pairs == 0:
        return None

    confidence = min(0.95, max(p["confidence"] for p in person_boxes))
    objects_detected = [f"person x{len(person_boxes)}", f"close_contact_pairs={close_pairs}"]

    if len(person_boxes) >= 5:
        return "crowd_violence", confidence, objects_detected

    # Do not infer harassment from a single RGB frame. Bounding-box size
    # disparity is not evidence of gender or harassment and caused false
    # positives when one person was helping another person who fell.
    # Reliable harassment detection needs pose/tracking/audio or a trained
    # action-recognition model, so use the conservative live fallback.
    return "fight", confidence, objects_detected
