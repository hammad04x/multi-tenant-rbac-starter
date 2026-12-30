import asyncHandler from "../../common/utils/asyncHandler.js";
import { sendSuccess } from "../../common/utils/response.js";
import { MESSAGES } from "../../common/constants/messages.js";
import * as hotelSettingsService from "./hotelSettings.service.js";

export const getSettings = asyncHandler(async (req, res) => {
  const data = await hotelSettingsService.getHotelSettings(req.hotelUser.hotelId);
  return sendSuccess(res, data, MESSAGES.HOTEL.DETAIL_FETCHED);
});

export const sendSettingsOtp = asyncHandler(async (req, res) => {
  const data = await hotelSettingsService.sendHotelSettingsOtp(req.hotelUser.sub, req.body);
  return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_SENT);
});

export const sendContactCurrentOtp = asyncHandler(async (req, res) => {
  const data = await hotelSettingsService.sendHotelContactCurrentOtp(
    req.hotelUser.hotelId,
    req.hotelUser.sub,
    req.body
  );
  return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_SENT);
});

export const verifyContactCurrentOtp = asyncHandler(async (req, res) => {
  const data = await hotelSettingsService.verifyHotelContactCurrentOtp(
    req.hotelUser.sub,
    req.body
  );
  return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_VERIFIED);
});

export const sendContactNewOtp = asyncHandler(async (req, res) => {
  const data = await hotelSettingsService.sendHotelContactNewOtp(
    req.hotelUser.hotelId,
    req.hotelUser.sub,
    req.body
  );
  return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_SENT);
});

export const verifyContactNewOtp = asyncHandler(async (req, res) => {
  const data = await hotelSettingsService.verifyHotelContactNewOtp(
    req.hotelUser.sub,
    req.body
  );
  return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_VERIFIED);
});

export const updateSettings = asyncHandler(async (req, res) => {
  const data = await hotelSettingsService.updateHotelSettings(
    req.hotelUser.hotelId,
    req.hotelUser.sub,
    req.body
  );
  return sendSuccess(res, data, MESSAGES.HOTEL.UPDATED);
});

export const updateLogo = asyncHandler(async (req, res) => {
  const data = await hotelSettingsService.updateHotelLogo(
    req.hotelUser.hotelId,
    req.hotelUser.sub,
    req.file
  );
  return sendSuccess(res, data, MESSAGES.HOTEL.UPDATED);
});
