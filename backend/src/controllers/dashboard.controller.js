const asyncHandler = require('../middlewares/asyncHandler');
const dashboardService = require('../services/dashboard.service');
const { sendSuccess } = require('../helpers/responseHelper');

const getDashboard = asyncHandler(async (req, res) => {
  const summary = await dashboardService.getDashboardSummary();
  sendSuccess(res, { data: summary });
});

// Powers the live map: camera locations + currently active alerts.
const getMapData = asyncHandler(async (req, res) => {
  const mapData = await dashboardService.getMapData();
  sendSuccess(res, { data: mapData });
});

module.exports = { getDashboard, getMapData };
