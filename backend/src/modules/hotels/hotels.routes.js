import express from "express";
import { verifyAdminToken } from "../../common/middleware/auth.middleware.js";
import { methodNotAllowed } from "../../common/utils/methodNotAllowed.js";
import * as hotelsController from "./hotels.controller.js";

const router = express.Router();

router.use(verifyAdminToken);

router.route("/kpis").get(hotelsController.getKpis).all(methodNotAllowed);
router.route("/").get(hotelsController.getHotels).all(methodNotAllowed);
router.route("/:id").get(hotelsController.getHotelById).all(methodNotAllowed);
router.route("/:id/staff").get(hotelsController.getHotelStaff).all(methodNotAllowed);
router
  .route("/:id/staff/:staffId/unblock")
  .patch(hotelsController.unblockHotelStaff)
  .all(methodNotAllowed);
router.route("/:id/status").patch(hotelsController.toggleStatus).all(methodNotAllowed);

export default router;
