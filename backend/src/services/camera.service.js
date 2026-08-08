const cameraRepository = require('../repositories/camera.repository');
const ApiError = require('../utils/ApiError');
const axios = require('axios');
const { CAMERA_STATUS } = require('../utils/constants');

const registerCamera = (data) => cameraRepository.create({ ...data, status: data.status || CAMERA_STATUS.ONLINE });

const listCameras = (filter) => cameraRepository.findAll(filter);

const getCameraById = async (id) => {
  const camera = await cameraRepository.findById(id);
  if (!camera) throw ApiError.notFound('Camera not found');
  return camera;
};

const updateCamera = async (id, data) => {
  const camera = await cameraRepository.updateById(id, data);
  if (!camera) throw ApiError.notFound('Camera not found');
  return camera;
};

const deleteCamera = async (id) => {
  const camera = await cameraRepository.deleteById(id);
  if (!camera) throw ApiError.notFound('Camera not found');
  return camera;
};

const markFrameReceived = (id) =>
  cameraRepository.updateById(id, { status: CAMERA_STATUS.ONLINE, lastFrameAt: new Date() });

// Pipes the upstream MJPEG response directly to the client. No frame is
// uploaded to Cloudinary, written to disk, or retained in memory.
const proxyLiveStream = async (id, res) => {
  const camera = await getCameraById(id);
  if (!camera.streamUrl) throw ApiError.notFound('Live stream is not configured for this camera');

  let upstream;
  try {
    upstream = await axios.get(camera.streamUrl, {
      responseType: 'stream',
      timeout: 10000,
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
  } catch (error) {
    throw ApiError.badGateway('Unable to connect to camera live stream', error.message);
  }

  res.status(200);
  res.setHeader('Content-Type', upstream.headers['content-type'] || 'multipart/x-mixed-replace');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  upstream.data.on('error', (error) => {
    if (!res.headersSent) res.destroy(error);
    else res.destroy();
  });
  res.on('close', () => upstream.data.destroy());
  upstream.data.pipe(res);
};

module.exports = { registerCamera, listCameras, getCameraById, updateCamera, deleteCamera, markFrameReceived, proxyLiveStream };
