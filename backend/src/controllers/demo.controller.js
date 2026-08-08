const asyncHandler = require('../middlewares/asyncHandler');
const demoService = require('../services/demo.service');
const { sendSuccess } = require('../helpers/responseHelper');

// Bonus endpoint (spec section 17): simulate an AI detection result for a
// chosen scenario, without needing the real YOLO/OpenCV service running.
const simulate = asyncHandler(async (req, res) => {
  const { cameraId, scenario } = req.body;
  const result = await demoService.simulateScenario(cameraId, scenario);

  sendSuccess(res, {
    data: result,
    message: result.alertCreated
      ? `Simulated "${scenario}" scenario — alert created`
      : `Simulated "${scenario}" scenario — no alert threshold reached`,
  });
});

module.exports = { simulate };
