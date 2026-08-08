const Notification = require('../models/Notification');

const create = (data) => Notification.create(data);

const findAll = (filter = {}, limit = 50) =>
  Notification.find(filter).populate('alert').populate('officer').sort({ createdAt: -1 }).limit(limit);

const updateById = (id, data) => Notification.findByIdAndUpdate(id, data, { new: true });

module.exports = { create, findAll, updateById };
