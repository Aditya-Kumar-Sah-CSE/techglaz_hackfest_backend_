"""
Risk-score computation, kept in sync with the Node backend's
src/utils/riskScore.js so a risk score means the same thing on both sides
even if the Node side recomputes it as a fallback.
"""

EVENT_WEIGHT = {
    "fight": 80,
    "woman_harassment": 95,
    "road_accident": 85,
    "fire": 100,
    "person_fallen": 65,
    "crowd_violence": 95,
    "weapon": 100,
    "running_person": 55,
    "medical_emergency": 90,
    "unknown": 20,
}


def compute_risk_score(confidence, event_type):
    clamped = max(0.0, min(1.0, confidence))
    weight = EVENT_WEIGHT.get(event_type, EVENT_WEIGHT["unknown"])
    score = clamped * 100 * 0.7 + weight * 0.3
    return round(max(0, min(100, score)))
