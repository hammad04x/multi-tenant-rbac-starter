import asyncHandler from "../../common/utils/asyncHandler.js";
import { sendSuccess } from "../../common/utils/response.js";
import { MESSAGES } from "../../common/constants/messages.js";
import * as hotelRolesService from "./hotelRoles.service.js";

export const listRoles = asyncHandler(async (req, res) => {
  const data = await hotelRolesService.listRolesWithPermissions(req.hotelUser.hotelId, req.query);
  return sendSuccess(res, data, MESSAGES.ROLE.LIST_FETCHED);
});

export const getRoleById = asyncHandler(async (req, res) => {
  const data = await hotelRolesService.getRoleById(req.hotelUser.hotelId, req.params.roleId);
  return sendSuccess(res, data, MESSAGES.ROLE.LIST_FETCHED);
});

export const listModules = asyncHandler(async (req, res) => {
  const data = await hotelRolesService.listModules();
  return sendSuccess(res, data, MESSAGES.ROLE.MODULES_FETCHED);
});

export const createRole = asyncHandler(async (req, res) => {
  const data = await hotelRolesService.createRole(
    req.hotelUser.hotelId,
    req.hotelUser.sub,
    req.body
  );
  return sendSuccess(res, data, MESSAGES.ROLE.CREATED, 201);
});

export const updatePermissions = asyncHandler(async (req, res) => {
  const data = await hotelRolesService.updateRolePermissions(
    req.hotelUser.hotelId,
    req.params.roleId,
    req.hotelUser.sub,
    req.body.permissions
  );
  return sendSuccess(res, data, MESSAGES.ROLE.PERMISSIONS_UPDATED);
});
