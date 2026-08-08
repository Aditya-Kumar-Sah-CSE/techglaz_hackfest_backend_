const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfToday = () => {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
};

const secondsBetween = (dateA, dateB) => Math.abs((dateA.getTime() - dateB.getTime()) / 1000);

const isWithinLastNSeconds = (date, seconds, referenceDate = new Date()) =>
  secondsBetween(date, referenceDate) <= seconds;

module.exports = { startOfToday, endOfToday, secondsBetween, isWithinLastNSeconds };
