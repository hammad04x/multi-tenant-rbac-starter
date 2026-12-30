import express from "express";
import validate from "../../common/middleware/validate.middleware.js";
import { verifyHotelAdminToken, requirePermission } from "../../common/middleware/auth.middleware.js";
import { methodNotAllowed } from "../../common/utils/methodNotAllowed.js";
import * as hotelRolesController from "./hotelRoles.controller.js";
import { createRoleSchema, updateRolePermissionsSchema } from "./hotelRoles.validation.js";

const router = express.Router();

router.use(verifyHotelAdminToken);

router.route("/modules").get(hotelRolesController.listModules).all(methodNotAllowed);

router
  .route("/")
  .get(hotelRolesController.listRoles)
  .post(
    requirePermission("roles", "canCreate"),
    validate(createRoleSchema),
    hotelRolesController.createRole
  )
  .all(methodNotAllowed);

router
  .route("/:roleId")
  .get(requirePermission("roles", "canRead"), hotelRolesController.getRoleById)
  .all(methodNotAllowed);

router
  .route("/:roleId/permissions")
  .put(
    requirePermission("roles", "canUpdate"),
    validate(updateRolePermissionsSchema),
    hotelRolesController.updatePermissions
  )
  .all(methodNotAllowed);

export default router;
