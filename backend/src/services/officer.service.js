const officerRepository = require('../repositories/officer.repository');
const ApiError = require('../utils/ApiError');
const { haversineDistanceKm } = require('../utils/haversine');

const registerOfficer = (data) => officerRepository.create(data);

const listOfficers = (filter) => officerRepository.findAll(filter);

const getOfficerById = async (id) => {
  const officer = await officerRepository.findById(id);
  if (!officer) throw ApiError.notFound('Officer not found');
  return officer;
};

const updateOfficer = async (id, data) => {
  const officer = await officerRepository.updateById(id, data);
  if (!officer) throw ApiError.notFound('Officer not found');
  return officer;
};

const deleteOfficer = async (id) => {
  const officer = await officerRepository.deleteById(id);
  if (!officer) throw ApiError.notFound('Officer not found');
  return officer;
};

/**
 * Straight Haversine-formula nearest-neighbor scan over available officers.
 * The officer roster for a hackathon demo is small (dozens, not millions),
 * so an in-memory scan is simpler and just as fast as a geospatial index.
 */
const findNearestAvailableOfficer = async (latitude, longitude) => {
  const availableOfficers = await officerRepository.findAvailable();
  if (!availableOfficers.length) return null;

  let nearest = null;
  let minDistance = Infinity;

  availableOfficers.forEach((officer) => {
    const distance = haversineDistanceKm(
      latitude,
      longitude,
      officer.currentLatitude,
      officer.currentLongitude
    );
    if (distance < minDistance) {
      minDistance = distance;
      nearest = officer;
    }
  });

  return { officer: nearest, distanceKm: Number(minDistance.toFixed(2)) };
};

module.exports = {
  registerOfficer,
  listOfficers,
  getOfficerById,
  updateOfficer,
  deleteOfficer,
  findNearestAvailableOfficer,
};
