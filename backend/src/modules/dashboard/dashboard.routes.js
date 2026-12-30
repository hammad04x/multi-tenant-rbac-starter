import express from "express";
import {
  requirePermission,
  verifyAdmin,
  verifyHotelAdminToken,
} from "../../common/middleware/auth.middleware.js";
import { methodNotAllowed } from "../../common/utils/methodNotAllowed.js";
import * as dashboardController from "./dashboard.controller.js";

const router = express.Router();

router.get("/overview", verifyAdmin, dashboardController.getOverview);
router.use(methodNotAllowed);

export const hotelDashboardRoutes = express.Router();
hotelDashboardRoutes.get(
  "/overview",
  verifyHotelAdminToken,
  requirePermission("dashboard", "canRead"),
  dashboardController.getHotelOverview
);
hotelDashboardRoutes.use(methodNotAllowed);

export default router;
