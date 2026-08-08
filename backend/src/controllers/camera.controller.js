const asyncHandler = require('../middlewares/asyncHandler');
const cameraService = require('../services/camera.service');
const { sendSuccess, sendCreated } = require('../helpers/responseHelper');

const createCamera = asyncHandler(async (req, res) => {
  const camera = await cameraService.registerCamera(req.body);
  sendCreated(res, camera, 'Camera registered successfully');
});

const getCameras = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const cameras = await cameraService.listCameras(status ? { status } : {});
  sendSuccess(res, { data: cameras });
});

const getCameraById = asyncHandler(async (req, res) => {
  const camera = await cameraService.getCameraById(req.params.id);
  sendSuccess(res, { data: camera });
});

const updateCamera = asyncHandler(async (req, res) => {
  const camera = await cameraService.updateCamera(req.params.id, req.body);
  sendSuccess(res, { data: camera, message: 'Camera updated successfully' });
});

const deleteCamera = asyncHandler(async (req, res) => {
  await cameraService.deleteCamera(req.params.id);
  sendSuccess(res, { message: 'Camera deleted successfully' });
});

const liveStream = asyncHandler(async (req, res) => {
  await cameraService.proxyLiveStream(req.params.id, res);
});

module.exports = { createCamera, getCameras, getCameraById, updateCamera, deleteCamera, liveStream };
