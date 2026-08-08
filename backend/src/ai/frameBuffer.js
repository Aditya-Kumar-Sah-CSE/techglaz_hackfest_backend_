/**
 * In-memory rolling store of recently uploaded frame URLs per camera.
 *
 * Because the demo camera "streams" by repeatedly hitting POST /api/frame,
 * we always have the last ~30s of frames sitting in memory. When an alert
 * fires, evidence.service pulls whatever falls inside the configured
 * before/after window straight out of this buffer instead of needing a
 * dedicated video pipeline.
 */
const MAX_AGE_MS = 30 * 1000;

const buffers = new Map(); // cameraId -> Array<{ url, capturedAt: Date }>

const push = (cameraId, frame) => {
  const key = String(cameraId);
  const list = buffers.get(key) || [];
  list.push(frame);

  const cutoff = Date.now() - MAX_AGE_MS;
  const pruned = list.filter((f) => f.capturedAt.getTime() >= cutoff);
  buffers.set(key, pruned);
};

/**
 * Frames captured in the `seconds` before `beforeDate` (defaults to now).
 */
const getRecentWithinWindow = (cameraId, seconds, beforeDate = new Date()) => {
  const list = buffers.get(String(cameraId)) || [];
  const cutoff = beforeDate.getTime() - seconds * 1000;
  return list.filter(
    (f) => f.capturedAt.getTime() >= cutoff && f.capturedAt.getTime() <= beforeDate.getTime()
  );
};

module.exports = { push, getRecentWithinWindow };
