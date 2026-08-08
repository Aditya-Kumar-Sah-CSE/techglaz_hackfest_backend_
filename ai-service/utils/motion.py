"""
Very lightweight motion estimator: grayscale frame-differencing against the
previous frame seen for the same camera. Good enough to distinguish "someone
is moving fast" (running) from "no movement" (possible medical emergency)
without needing a full optical-flow/tracking model — appropriate for a
hackathon demo's frame-by-frame HTTP API (no persistent video stream on this
side).

IMPORTANT: when frames arrive as sparse HTTP snapshots (e.g. polling a phone
camera app every 1-3 seconds, as opposed to a real continuous video feed), a
SINGLE frame-diff is dominated by noise that has nothing to do with real
motion — JPEG re-encoding, auto-exposure/white-balance hunting, tiny hand
fidgets — and will very easily spike past any reasonable threshold even when
nobody is actually "moving fast". To avoid that turning into false
fight/running classifications, this keeps a short rolling history per
camera and returns the AVERAGE of the last few diffs, so a real, sustained
motion event reads very differently from one noisy snapshot pair.
"""

from collections import deque

import cv2
import numpy as np

_HISTORY_LEN = 3

_last_gray = {}  # camera_id -> grayscale numpy array
_history = {}  # camera_id -> deque[float] of recent raw diffs


def compute_motion_score(camera_id, frame):
    """
    Returns the smoothed mean absolute pixel difference (0-255 scale)
    between this frame and the last few frames seen for this camera.
    Returns 0 for the first frame of a camera (nothing to compare against yet).
    """
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    gray = cv2.resize(gray, (320, 180))  # normalize size/cost regardless of source resolution

    previous = _last_gray.get(camera_id)
    _last_gray[camera_id] = gray

    if previous is None:
        _history[camera_id] = deque(maxlen=_HISTORY_LEN)
        return 0.0

    raw_diff = float(np.mean(cv2.absdiff(previous, gray)))

    history = _history.setdefault(camera_id, deque(maxlen=_HISTORY_LEN))
    history.append(raw_diff)

    return sum(history) / len(history)
