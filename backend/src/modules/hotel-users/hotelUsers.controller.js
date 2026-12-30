import asyncHandler from "../../common/utils/asyncHandler.js";
import { sendSuccess } from "../../common/utils/response.js";
import { MESSAGES } from "../../common/constants/messages.js";
import * as hotelUsersService from "./hotelUsers.service.js";

export const list = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.listStaff(req.hotelUser.hotelId, req.query);
  return sendSuccess(res, data, MESSAGES.USER.LIST_FETCHED);
});

export const create = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.createStaff(
    req.hotelUser.hotelId,
    req.hotelUser.sub,
    req.body,
    req.hotelUser.role
  );
  return sendSuccess(res, data, MESSAGES.USER.CREATED, 201);
});

export const update = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.updateStaff(
    req.hotelUser.hotelId,
    req.params.id,
    req.hotelUser.sub,
    req.body,
    req.hotelUser.role
  );
  return sendSuccess(res, data, MESSAGES.USER.UPDATED);
});

export const remove = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.deleteStaff(
    req.hotelUser.hotelId,
    req.params.id,
    req.hotelUser.sub
  );
  return sendSuccess(res, data, MESSAGES.USER.DELETED);
});

export const unblock = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.unblockStaff(
    req.hotelUser.hotelId,
    req.params.id,
    req.hotelUser.sub
  );
  return sendSuccess(res, data, MESSAGES.AUTH.ACCOUNT_UNBLOCKED);
});

export const updateAvatar = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.updateStaffAvatar(
    req.hotelUser.hotelId,
    req.params.id,
    req.hotelUser.sub,
    req.file,
    req.hotelUser.role
  );
  return sendSuccess(res, data, MESSAGES.USER.UPDATED);
});

export const loginHistory = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.getHotelLoginHistory(req.hotelUser.hotelId, req.query);
  return sendSuccess(res, data, MESSAGES.AUTH.LOGIN_HISTORY_FETCHED);
});

export const sessions = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.getStaffSessions(req.hotelUser.hotelId, req.params.id);
  return sendSuccess(res, data, MESSAGES.AUTH.SESSIONS_FETCHED);
});

export const revokeSessions = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.revokeStaffSessions(
    req.hotelUser.hotelId,
    req.params.id,
    req.hotelUser.sub
  );
  return sendSuccess(res, data, MESSAGES.AUTH.OTHER_SESSIONS_REVOKED);
});

export const detail = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.getStaffById(req.hotelUser.hotelId, req.params.id);
  return sendSuccess(res, data, MESSAGES.USER.LIST_FETCHED);
});

export const staffLoginHistory = asyncHandler(async (req, res) => {
  const data = await hotelUsersService.getStaffLoginHistory(
    req.hotelUser.hotelId,
    req.params.id,
    req.query
  );
  return sendSuccess(res, data, MESSAGES.AUTH.LOGIN_HISTORY_FETCHED);
});
