const { v4: uuidv4 } = require('uuid');

/**
 * Human-readable, sortable incident number: INC-YYYYMMDD-XXXXXX
 * The suffix is a slice of a UUID rather than a DB counter, so it stays
 * collision-safe without an extra round trip or a dedicated counters collection.
 */
const generateIncidentNumber = (date = new Date()) => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const suffix = uuidv4().split('-')[0].toUpperCase();

  return `INC-${yyyy}${mm}${dd}-${suffix}`;
};

module.exports = generateIncidentNumber;
