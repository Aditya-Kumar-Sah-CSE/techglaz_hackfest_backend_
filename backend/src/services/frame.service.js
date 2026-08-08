const cameraService = require('./camera.service');
const cloudinaryService = require('./cloudinary.service');
const alertService = require('./alert.service');
const aiClient = require('../ai/aiClient');
const frameBuffer = require('../ai/frameBuffer');
const evidenceService = require('./evidence.service');

/**
 * Handles a single uploaded frame end-to-end:
 * 1. Fetch the camera (404s if unknown).
 * 2. In parallel: send the raw bytes to the Python AI service, and upload
 *    the frame to Cloudinary for permanent storage.
 * 3. Record the frame in the rolling in-memory buffer (used for evidence
 *    clips) and append it to any currently-open post-event capture window.
 * 4. Hand the AI result off to alert.service, which owns the
 *    rolling-confidence/alert-creation decision.
 */
const handleFrameUpload = async (cameraId, fileBuffer) => {
  const camera = await cameraService.getCameraById(cameraId);
  const capturedAt = new Date();

  const [aiResult, uploadResult] = await Promise.all([
    aiClient.analyzeFrame(fileBuffer, { cameraId: String(cameraId) }),
    cloudinaryService.uploadBuffer(fileBuffer, { folder: 'guardianai/frames', resourceType: 'image' }),
  ]);

  const frame = { url: uploadResult.secure_url, capturedAt };
  frameBuffer.push(camera._id, frame);
  await evidenceService.appendFrameIfCapturing(camera._id, frame);
  await cameraService.markFrameReceived(camera._id);

  const detection = await alertService.processDetectionResult(camera, aiResult, uploadResult.secure_url);

  return { aiResult, frameUrl: uploadResult.secure_url, ...detection };
};

module.exports = { handleFrameUpload };
