const Incident = require('../models/Incident');

const create = (data) => Incident.create(data);

const findById = (id) => Incident.findById(id).populate('alert').populate('camera');

const findByIncidentNumber = (incidentNumber) => Incident.findOne({ incidentNumber });

const findAll = (filter = {}, limit = 50) =>
  Incident.find(filter).populate('camera', 'name location').sort({ createdAt: -1 }).limit(limit);

const updateById = (id, data) => Incident.findByIdAndUpdate(id, data, { new: true, runValidators: true });

module.exports = { create, findById, findByIncidentNumber, findAll, updateById };
