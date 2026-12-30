import express from "express";
import validate from "../../common/middleware/validate.middleware.js";
import { verifyHotelAdminToken } from "../../common/middleware/auth.middleware.js";
import { uploadSingle } from "../../common/middleware/upload.middleware.js";
import { methodNotAllowed } from "../../common/utils/methodNotAllowed.js";
import * as hotelAuthController from "./hotelAuth.controller.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  hotelLoginSchema,
  hotelSignupSchema,
  resetPasswordSchema,
  sendCurrentContactOtpSchema,
  sendNewContactOtpSchema,
  sendPasswordChangeOtpSchema,
  updateProfileSchema,
  verifyCurrentContactOtpSchema,
  verifyNewContactOtpSchema,
  verifyPasswordChangeOtpSchema,
  verifyResetOtpSchema,
} from "./hotelAuth.validation.js";

const router = express.Router();

router
  .route("/check-slug")
  .get(hotelAuthController.checkSlug)
  .all(methodNotAllowed);

router
  .route("/signup")
  .post(validate(hotelSignupSchema), hotelAuthController.signup)
  .all(methodNotAllowed);

router
  .route("/login")
  .post(validate(hotelLoginSchema), hotelAuthController.login)
  .all(methodNotAllowed);

router
  .route("/forgot-password")
  .post(validate(forgotPasswordSchema), hotelAuthController.forgotPassword)
  .all(methodNotAllowed);

router
  .route("/verify-reset-otp")
  .post(validate(verifyResetOtpSchema), hotelAuthController.verifyResetOtp)
  .all(methodNotAllowed);

router
  .route("/reset-password")
  .post(validate(resetPasswordSchema), hotelAuthController.resetPassword)
  .all(methodNotAllowed);

router
  .route("/me")
  .get(verifyHotelAdminToken, hotelAuthController.getMe)
  .all(methodNotAllowed);

router
  .route("/profile")
  .put(verifyHotelAdminToken, validate(updateProfileSchema), hotelAuthController.updateProfile)
  .all(methodNotAllowed);

router
  .route("/profile/avatar")
  .post(verifyHotelAdminToken, uploadSingle("avatar"), hotelAuthController.updateAvatar)
  .all(methodNotAllowed);

router
  .route("/profile/contact/send-current-otp")
  .post(
    verifyHotelAdminToken,
    validate(sendCurrentContactOtpSchema),
    hotelAuthController.sendCurrentContactOtp
  )
  .all(methodNotAllowed);

router
  .route("/profile/contact/verify-current-otp")
  .post(
    verifyHotelAdminToken,
    validate(verifyCurrentContactOtpSchema),
    hotelAuthController.verifyCurrentContactOtp
  )
  .all(methodNotAllowed);

router
  .route("/profile/contact/send-new-otp")
  .post(
    verifyHotelAdminToken,
    validate(sendNewContactOtpSchema),
    hotelAuthController.sendNewContactOtp
  )
  .all(methodNotAllowed);

router
  .route("/profile/contact/verify-new-otp")
  .post(
    verifyHotelAdminToken,
    validate(verifyNewContactOtpSchema),
    hotelAuthController.verifyNewContactOtp
  )
  .all(methodNotAllowed);

router
  .route("/profile/password-otp")
  .post(
    verifyHotelAdminToken,
    validate(sendPasswordChangeOtpSchema),
    hotelAuthController.sendPasswordChangeOtp
  )
  .all(methodNotAllowed);

router
  .route("/profile/verify-password-otp")
  .post(
    verifyHotelAdminToken,
    validate(verifyPasswordChangeOtpSchema),
    hotelAuthController.verifyPasswordChangeOtp
  )
  .all(methodNotAllowed);

router
  .route("/profile/change-password")
  .put(
    verifyHotelAdminToken,
    validate(changePasswordSchema),
    hotelAuthController.changePassword
  )
  .all(methodNotAllowed);

router
  .route("/sessions")
  .get(verifyHotelAdminToken, hotelAuthController.getSessions)
  .all(methodNotAllowed);

router
  .route("/sessions/revoke-others")
  .post(verifyHotelAdminToken, hotelAuthController.revokeOtherSessions)
  .all(methodNotAllowed);

router
  .route("/sessions/:sessionId")
  .delete(verifyHotelAdminToken, hotelAuthController.revokeSession)
  .all(methodNotAllowed);

router
  .route("/login-history")
  .get(verifyHotelAdminToken, hotelAuthController.getLoginHistory)
  .all(methodNotAllowed);

router
  .route("/logout")
  .post(verifyHotelAdminToken, hotelAuthController.logout)
  .all(methodNotAllowed);

export default router;
