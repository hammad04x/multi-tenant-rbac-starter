import express from "express";
import validate from "../../common/middleware/validate.middleware.js";
import {
  requirePermission,
  verifyHotelAdminToken,
} from "../../common/middleware/auth.middleware.js";
import { uploadSingle } from "../../common/middleware/upload.middleware.js";
import { methodNotAllowed } from "../../common/utils/methodNotAllowed.js";
import * as hotelSettingsController from "./hotelSettings.controller.js";
import {
  sendHotelContactCurrentOtpSchema,
  sendHotelContactNewOtpSchema,
  sendHotelSettingsOtpSchema,
  updateHotelSettingsSchema,
  verifyHotelContactCurrentOtpSchema,
  verifyHotelContactNewOtpSchema,
} from "./hotelSettings.validation.js";

const router = express.Router();

router.use(verifyHotelAdminToken);

router
  .route("/send-otp")
  .post(
    requirePermission("settings", "canUpdate"),
    validate(sendHotelSettingsOtpSchema),
    hotelSettingsController.sendSettingsOtp
  )
  .all(methodNotAllowed);

router
  .route("/contact/send-current-otp")
  .post(
    requirePermission("settings", "canUpdate"),
    validate(sendHotelContactCurrentOtpSchema),
    hotelSettingsController.sendContactCurrentOtp
  )
  .all(methodNotAllowed);

router
  .route("/contact/verify-current-otp")
  .post(
    requirePermission("settings", "canUpdate"),
    validate(verifyHotelContactCurrentOtpSchema),
    hotelSettingsController.verifyContactCurrentOtp
  )
  .all(methodNotAllowed);

router
  .route("/contact/send-new-otp")
  .post(
    requirePermission("settings", "canUpdate"),
    validate(sendHotelContactNewOtpSchema),
    hotelSettingsController.sendContactNewOtp
  )
  .all(methodNotAllowed);

router
  .route("/contact/verify-new-otp")
  .post(
    requirePermission("settings", "canUpdate"),
    validate(verifyHotelContactNewOtpSchema),
    hotelSettingsController.verifyContactNewOtp
  )
  .all(methodNotAllowed);

router
  .route("/logo")
  .post(
    requirePermission("settings", "canUpdate"),
    uploadSingle("logo"),
    hotelSettingsController.updateLogo
  )
  .all(methodNotAllowed);

router
  .route("/")
  .get(requirePermission("settings", "canRead"), hotelSettingsController.getSettings)
  .put(
    requirePermission("settings", "canUpdate"),
    validate(updateHotelSettingsSchema),
    hotelSettingsController.updateSettings
  )
  .all(methodNotAllowed);

export default router;
