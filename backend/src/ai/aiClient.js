const axios = require('axios');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const logger = require('../config/logger');

/**
 * Sends a single frame to the Python (YOLO/OpenCV) AI service and returns its
 * structured detection result. The frame is base64-encoded into a JSON body
 * rather than multipart — the Python side already has to decode one JPEG per
 * request, and this keeps the Node client dependency-free (no form-data lib).
 *
 * Expected AI service response shape:
 * { danger, confidence, event, riskScore, objectsDetected, summary }
 */
const analyzeFrame = async (imageBuffer, meta = {}) => {
  try {
    const { data } = await axios.post(
      `${env.AI_SERVICE_URL}/detect`,
      { image: imageBuffer.toString('base64'), ...meta },
      { timeout: env.AI_SERVICE_TIMEOUT_MS }
    );
    return data;
  } catch (error) {
    logger.error(`AI service call failed: ${error.message}`);
    throw ApiError.badGateway('AI detection service is unavailable', error.message);
  }
};

module.exports = { analyzeFrame };
