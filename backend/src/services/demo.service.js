const cameraService = require('./camera.service');
const alertService = require('./alert.service');
const env = require('../config/env');
const { EVENT_TYPES } = require('../utils/constants');

// A neutral placeholder frame — the bonus /api/demo/simulate endpoint exists
// specifically so the whole alert pipeline (rolling confidence -> Alert ->
// Evidence -> Incident -> notification) can be demoed without a live camera
// or the Python AI service running.
const PLACEHOLDER_FRAME_URL = 'https://placehold.co/640x360?text=GuardianAI+Demo+Frame';

// A confirmation confidence comfortably above the default 90% threshold —
// used to fill out the rolling window so the demo reliably raises an alert
// regardless of the deployment's CONFIDENCE_WINDOW_SIZE.
const CONFIRMATION_CONFIDENCE = 0.97;

// Each scenario's "buildup" mirrors the spec's own example (60% -> 82% ->
// 91%) purely for narrative/UX in the response payload; the actual alert
// decision is driven by the confirmation frames appended below.
const SCENARIOS = {
  fight: { eventType: EVENT_TYPES.FIGHT, buildup: [0.6, 0.78, 0.88], objectsDetected: ['person', 'person'] },
  fire: { eventType: EVENT_TYPES.FIRE, buildup: [0.65, 0.8, 0.9], objectsDetected: ['fire', 'smoke'] },
  weapon: { eventType: EVENT_TYPES.WEAPON, buildup: [0.7, 0.84, 0.92], objectsDetected: ['person', 'knife'] },
  accident: { eventType: EVENT_TYPES.ROAD_ACCIDENT, buildup: [0.62, 0.79, 0.89], objectsDetected: ['car', 'person'] },
  fall: { eventType: EVENT_TYPES.PERSON_FALLEN, buildup: [0.58, 0.74, 0.87], objectsDetected: ['person'] },
  woman_harassment: {
    eventType: EVENT_TYPES.WOMAN_HARASSMENT,
    buildup: [0.6, 0.82, 0.91],
    objectsDetected: ['person', 'person'],
  },
};

/**
 * Feeds a synthetic sequence of confidence readings for the chosen scenario
 * through the real alert.service pipeline, one frame at a time, so the
 * rolling-confidence window fills up exactly as it would from live frames.
 * The buildup frames tell the story; the trailing confirmation frames
 * guarantee the rolling average clears the alert threshold by the end.
 */
const simulateScenario = async (cameraId, scenarioKey) => {
  const scenario = SCENARIOS[scenarioKey];
  const camera = await cameraService.getCameraById(cameraId);

  const confirmationFrames = Array(env.CONFIDENCE_WINDOW_SIZE).fill(CONFIRMATION_CONFIDENCE);
  const confidenceSequence = [...scenario.buildup, ...confirmationFrames];

  const frameResults = [];
  for (const confidence of confidenceSequence) {
    // eslint-disable-next-line no-await-in-loop
    const result = await alertService.processDetectionResult(
      camera,
      { event: scenario.eventType, confidence, objectsDetected: scenario.objectsDetected },
      PLACEHOLDER_FRAME_URL
    );
    frameResults.push({ confidence, alertCreated: result.alertCreated, rollingAverage: result.rollingAverage, result });
  }

  const finalFrame = frameResults[frameResults.length - 1];

  return {
    scenario: scenarioKey,
    frames: frameResults.map(({ confidence, alertCreated, rollingAverage }) => ({
      confidence,
      alertCreated,
      rollingAverage,
    })),
    alertCreated: finalFrame.alertCreated,
    finalRollingAverage: finalFrame.rollingAverage,
    alert: finalFrame.result.alert,
    evidence: finalFrame.result.evidence,
    incident: finalFrame.result.incident,
  };
};

module.exports = { simulateScenario, SCENARIOS };
