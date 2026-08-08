const { haversineDistanceKm } = require('../utils/haversine');

/**
 * Static hospital directory for the demo. The spec's MongoDB schema list
 * (Camera, Alert, Officer, Evidence, Notification, Incident) doesn't include
 * a Hospital collection, so a small fixture list is enough to power
 * "suggest nearest hospital" for healthcare events without over-scoping the
 * data model. Swap this for a real Hospital collection later if needed.
 */
const HOSPITALS = [
  { name: 'City General Hospital', latitude: 28.6139, longitude: 77.209, phone: '+91-11-2345-6789' },
  { name: 'St. Mary Medical Center', latitude: 28.5355, longitude: 77.391, phone: '+91-11-2345-1122' },
  { name: 'Sunrise Multi-Specialty Hospital', latitude: 28.7041, longitude: 77.1025, phone: '+91-11-2345-3344' },
  { name: 'Apex Trauma & Emergency Care', latitude: 28.4595, longitude: 77.0266, phone: '+91-11-2345-5566' },
];

const findNearestHospital = (latitude, longitude) => {
  if (!HOSPITALS.length) return null;

  let nearest = null;
  let minDistance = Infinity;

  HOSPITALS.forEach((hospital) => {
    const distance = haversineDistanceKm(latitude, longitude, hospital.latitude, hospital.longitude);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = hospital;
    }
  });

  return { ...nearest, distanceKm: Number(minDistance.toFixed(2)) };
};

module.exports = { findNearestHospital, HOSPITALS };
