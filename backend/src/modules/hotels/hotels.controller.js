import asyncHandler from "../../common/utils/asyncHandler.js";
import { sendSuccess } from "../../common/utils/response.js";
import { MESSAGES } from "../../common/constants/messages.js";
import * as hotelsService from "./hotels.service.js";

export const getKpis = asyncHandler(async (req, res) => {
  const data = await hotelsService.getHotelKpis();
  return sendSuccess(res, data, MESSAGES.HOTEL.KPI_FETCHED);
});

export const getHotels = asyncHandler(async (req, res) => {
  const data = await hotelsService.getHotelsList(req.query);
  return sendSuccess(res, data, MESSAGES.HOTEL.LIST_FETCHED);
});

export const toggleStatus = asyncHandler(async (req, res) => {
  const data = await hotelsService.toggleHotelStatus(req.params.id, req.adminUser?.sub);
  return sendSuccess(res, data, MESSAGES.HOTEL.UPDATED);
});

export const getHotelById = asyncHandler(async (req, res) => {
  const data = await hotelsService.getHotelById(req.params.id);
  return sendSuccess(res, data, MESSAGES.HOTEL.DETAIL_FETCHED);
});

export const getHotelStaff = asyncHandler(async (req, res) => {
  const data = await hotelsService.getHotelStaff(req.params.id, req.query);
  return sendSuccess(res, data, MESSAGES.HOTEL.STAFF_FETCHED);
});

export const unblockHotelStaff = asyncHandler(async (req, res) => {
  const data = await hotelsService.unblockHotelStaff(
    req.params.id,
    req.params.staffId,
    req.adminUser?.sub
  );
  return sendSuccess(res, data, MESSAGES.AUTH.ACCOUNT_UNBLOCKED);
});
