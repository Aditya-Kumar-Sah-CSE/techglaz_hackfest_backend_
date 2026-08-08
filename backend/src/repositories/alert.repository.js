const Alert = require('../models/Alert');

const create = (data) => Alert.create(data);

const findById = (id) =>
  Alert.findById(id).populate('camera').populate('assignedOfficer').populate('evidence');

const findAll = (filter = {}, { limit = 50, skip = 0, sort = { createdAt: -1 } } = {}) =>
  Alert.find(filter).populate('camera', 'name location latitude longitude').sort(sort).skip(skip).limit(limit);

const updateById = (id, data) => Alert.findByIdAndUpdate(id, data, { new: true, runValidators: true });

const countByFilter = (filter = {}) => Alert.countDocuments(filter);

const findActive = () =>
  Alert.find({ status: { $nin: ['resolved', 'false_alarm'] } }).populate('camera', 'name location latitude longitude');

module.exports = { create, findById, findAll, updateById, countByFilter, findActive };
