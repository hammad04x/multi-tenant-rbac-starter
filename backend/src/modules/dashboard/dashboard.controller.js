import asyncHandler from "../../common/utils/asyncHandler.js";
import { sendSuccess } from "../../common/utils/response.js";
import * as dashboardService from "./dashboard.service.js";

export const getOverview = asyncHandler(async (req, res) => {
  const data = await dashboardService.getOverviewMetrics(null);
  return sendSuccess(res, data, "Dashboard overview fetched");
});

export const getHotelOverview = asyncHandler(async (req, res) => {
  const data = await dashboardService.getOverviewMetrics(req.hotelUser?.hotelId || null);
  return sendSuccess(res, data, "Dashboard overview fetched");
});
