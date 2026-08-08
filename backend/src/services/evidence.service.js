const evidenceRepository = require('../repositories/evidence.repository');
const frameBuffer = require('../ai/frameBuffer');
const env = require('../config/env');

// cameraId -> { evidenceId, expiresAt } — an open "capture the next N seconds
// of frames as post-event evidence" window, opened the moment an alert fires.
const activeCaptures = new Map();

/**
 * Creates the Evidence document for a freshly-raised alert, pre-populated
 * with whatever frames are already sitting in the rolling frameBuffer for the
 * `EVIDENCE_CLIP_WINDOW_SECONDS` before the trigger frame. Then opens a
 * post-event capture window so frames uploaded over the next N seconds are
 * appended as they arrive (see appendFrameIfCapturing below).
 */
const createEvidenceForAlert = async ({ alert, camera, imageUrl, aiSummary, triggeredAt }) => {
  const preEventFrames = frameBuffer.getRecentWithinWindow(
    camera._id,
    env.EVIDENCE_CLIP_WINDOW_SECONDS,
    triggeredAt
  );

  const evidence = await evidenceRepository.create({
    alert: alert._id,
    camera: camera._id,
    image: imageUrl,
    aiSummary,
    timestamp: triggeredAt,
    preEventFrames,
    postEventFrames: [],
  });

  activeCaptures.set(String(camera._id), {
    evidenceId: evidence._id,
    expiresAt: triggeredAt.getTime() + env.EVIDENCE_CLIP_WINDOW_SECONDS * 1000,
  });

  return evidence;
};

/**
 * Called on every frame upload (see frame.service.js), regardless of whether
 * that frame triggered an alert. If this camera has an open post-event
 * capture window, the frame is appended to that Evidence doc; the window is
 * closed once it expires.
 */
const appendFrameIfCapturing = async (cameraId, frame) => {
  const key = String(cameraId);
  const capture = activeCaptures.get(key);
  if (!capture) return;

  if (Date.now() > capture.expiresAt) {
    activeCaptures.delete(key);
    return;
  }

  await evidenceRepository.appendPostEventFrame(capture.evidenceId, frame);
};

/**
 * Garbage-collects capture windows whose camera stopped streaming before the
 * window naturally expired via appendFrameIfCapturing. Run periodically by
 * jobs/evidenceClipJob.js so activeCaptures never grows unbounded.
 */
const closeExpiredCaptures = () => {
  const now = Date.now();
  for (const [cameraId, capture] of activeCaptures.entries()) {
    if (now > capture.expiresAt) {
      activeCaptures.delete(cameraId);
    }
  }
};

module.exports = { createEvidenceForAlert, appendFrameIfCapturing, closeExpiredCaptures };
