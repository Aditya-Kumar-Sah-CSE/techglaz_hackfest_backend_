const Evidence = require('../models/Evidence');

const create = (data) => Evidence.create(data);

const findById = (id) => Evidence.findById(id);

const findByAlert = (alertId) => Evidence.findOne({ alert: alertId });

const findByCamera = (cameraId) => Evidence.find({ camera: cameraId }).sort({ createdAt: -1 });

const appendPostEventFrame = (evidenceId, frame) =>
  Evidence.findByIdAndUpdate(evidenceId, { $push: { postEventFrames: frame } }, { new: true });

module.exports = { create, findById, findByAlert, findByCamera, appendPostEventFrame };
