const asyncHandler = require('../middlewares/asyncHandler');
const notificationRepository = require('../repositories/notification.repository');
const { sendSuccess } = require('../helpers/responseHelper');

const getNotifications = asyncHandler(async (req, res) => {
  const { officerId, channel, limit } = req.query;
  const filter = {};
  if (officerId) filter.officer = officerId;
  if (channel) filter.channel = channel;

  const notifications = await notificationRepository.findAll(filter, limit ? Number(limit) : 50);
  sendSuccess(res, { data: notifications });
});

module.exports = { getNotifications };
