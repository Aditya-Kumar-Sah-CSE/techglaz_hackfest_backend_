const env = require('../config/env');

/**
 * In-memory rolling confidence engine — one entry per camera.
 *
 * Spec example: Frame1 60%, Frame2 82%, Frame3 91%, Frame4 95% -> average > 90% -> alert.
 * We keep the last CONFIDENCE_WINDOW_SIZE confidence readings per camera and only
 * raise an alert once the window is full AND the rolling average clears the
 * configured threshold. A single noisy high-confidence frame should not, by
 * itself, trigger a real-world emergency response.
 *
 * A cooldown after an alert prevents the same sustained event from spawning a
 * new Alert document on every subsequent frame while it's still happening.
 */
const buffers = new Map(); // cameraId -> { eventType, confidences: number[], lastAlertAt: number }

const COOLDOWN_MS = 60 * 1000;

const getWindowSize = () => env.CONFIDENCE_WINDOW_SIZE;
const getThreshold = () => env.ALERT_CONFIDENCE_THRESHOLD;

const push = (cameraId, eventType, confidence) => {
  const key = String(cameraId);
  const existing = buffers.get(key);

  // A different event type breaks continuity — start a fresh rolling window,
  // but keep the cooldown timestamp so we don't immediately re-alert.
  const entry =
    existing && existing.eventType === eventType
      ? existing
      : { eventType, confidences: [], lastAlertAt: existing ? existing.lastAlertAt : 0 };

  entry.confidences.push(confidence);
  if (entry.confidences.length > getWindowSize()) {
    entry.confidences.shift();
  }
  buffers.set(key, entry);

  const average = entry.confidences.reduce((sum, c) => sum + c, 0) / entry.confidences.length;
  const windowFull = entry.confidences.length >= getWindowSize();
  const inCooldown = Date.now() - entry.lastAlertAt < COOLDOWN_MS;

  return {
    average,
    sampleCount: entry.confidences.length,
    windowFull,
    shouldAlert: windowFull && average >= getThreshold() && !inCooldown,
  };
};

const markAlerted = (cameraId) => {
  const entry = buffers.get(String(cameraId));
  if (entry) {
    entry.lastAlertAt = Date.now();
    entry.confidences = [];
  }
};

const reset = (cameraId) => buffers.delete(String(cameraId));

module.exports = { push, markAlerted, reset };
