import express from "express";
import validate from "../../common/middleware/validate.middleware.js";
import { verifyAdminToken } from "../../common/middleware/auth.middleware.js";
import { methodNotAllowed } from "../../common/utils/methodNotAllowed.js";
import * as authController from "./auth.controller.js";
import { loginSchema, signupSchema } from "./auth.validation.js";

const router = express.Router();

router
  .route("/signup")
  .post(validate(signupSchema), authController.signup)
  .all(methodNotAllowed);

router
  .route("/login")
  .post(validate(loginSchema), authController.login)
  .all(methodNotAllowed);

router
  .route("/me")
  .get(verifyAdminToken, authController.getProfile)
  .all(methodNotAllowed);

router
  .route("/profile")
  .get(verifyAdminToken, authController.getProfile)
  .all(methodNotAllowed);

router
  .route("/logout")
  .post(verifyAdminToken, authController.logout)
  .all(methodNotAllowed);

export default router;
