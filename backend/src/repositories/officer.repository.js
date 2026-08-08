const Officer = require('../models/Officer');

const create = (data) => Officer.create(data);

const findAll = (filter = {}) => Officer.find(filter).sort({ createdAt: -1 });

const findById = (id) => Officer.findById(id);

const findAvailable = () => Officer.find({ available: true });

const updateById = (id, data) => Officer.findByIdAndUpdate(id, data, { new: true, runValidators: true });

const deleteById = (id) => Officer.findByIdAndDelete(id);

module.exports = { create, findAll, findById, findAvailable, updateById, deleteById };
