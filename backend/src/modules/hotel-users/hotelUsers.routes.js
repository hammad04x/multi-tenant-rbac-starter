import express from "express";
import validate from "../../common/middleware/validate.middleware.js";
import { verifyHotelAdminToken, requirePermission } from "../../common/middleware/auth.middleware.js";
import { uploadSingle } from "../../common/middleware/upload.middleware.js";
import { methodNotAllowed } from "../../common/utils/methodNotAllowed.js";
import * as hotelUsersController from "./hotelUsers.controller.js";
import { createStaffSchema, updateStaffSchema } from "./hotelUsers.validation.js";

const router = express.Router();

router.use(verifyHotelAdminToken);

router
  .route("/login-history")
  .get(requirePermission("users", "canRead"), hotelUsersController.loginHistory)
  .all(methodNotAllowed);

router
  .route("/")
  .get(requirePermission("users", "canRead"), hotelUsersController.list)
  .post(
    requirePermission("users", "canCreate"),
    validate(createStaffSchema),
    hotelUsersController.create
  )
  .all(methodNotAllowed);

router
  .route("/:id/login-history")
  .get(requirePermission("users", "canRead"), hotelUsersController.staffLoginHistory)
  .all(methodNotAllowed);

router
  .route("/:id/sessions")
  .get(requirePermission("users", "canRead"), hotelUsersController.sessions)
  .all(methodNotAllowed);

router
  .route("/:id/revoke-sessions")
  .post(requirePermission("users", "canUpdate"), hotelUsersController.revokeSessions)
  .all(methodNotAllowed);

router
  .route("/:id/avatar")
  .post(
    requirePermission("users", "canUpdate"),
    uploadSingle("avatar"),
    hotelUsersController.updateAvatar
  )
  .all(methodNotAllowed);

router
  .route("/:id/unblock")
  .patch(requirePermission("users", "canUpdate"), hotelUsersController.unblock)
  .all(methodNotAllowed);

router
  .route("/:id")
  .get(requirePermission("users", "canRead"), hotelUsersController.detail)
  .put(
    requirePermission("users", "canUpdate"),
    validate(updateStaffSchema),
    hotelUsersController.update
  )
  .delete(requirePermission("users", "canDelete"), hotelUsersController.remove)
  .all(methodNotAllowed);

export default router;
