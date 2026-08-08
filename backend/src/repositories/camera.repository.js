const Camera = require('../models/Camera');

const create = (data) => Camera.create(data);

const findAll = (filter = {}) => Camera.find(filter).sort({ createdAt: -1 });

const findById = (id) => Camera.findById(id);

const updateById = (id, data) => Camera.findByIdAndUpdate(id, data, { new: true, runValidators: true });

const deleteById = (id) => Camera.findByIdAndDelete(id);

const countByStatus = (status) => Camera.countDocuments({ status });

const countAll = () => Camera.countDocuments();

module.exports = { create, findAll, findById, updateById, deleteById, countByStatus, countAll };
