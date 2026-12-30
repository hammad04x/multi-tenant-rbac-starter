import express from "express";
import healthRoutes from "../modules/health/health.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";
import dashboardRoutes, { hotelDashboardRoutes } from "../modules/dashboard/dashboard.routes.js";
import hotelsRoutes from "../modules/hotels/hotels.routes.js";
import hotelAuthRoutes from "../modules/hotel-auth/hotelAuth.routes.js";
import hotelUsersRoutes from "../modules/hotel-users/hotelUsers.routes.js";
import hotelRolesRoutes from "../modules/hotel-roles/hotelRoles.routes.js";
import hotelSettingsRoutes from "../modules/hotel-settings/hotelSettings.routes.js";
import { rateLimit } from "../common/middleware/rateLimit.middleware.js";

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: "Too many authentication requests. Please try again later.",
});

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/auth", authRateLimiter, authRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/hotels", hotelsRoutes);

// Hotel Admin Panel routes
router.use("/hotel-admin/auth", authRateLimiter, hotelAuthRoutes);
router.use("/hotel-admin/dashboard", hotelDashboardRoutes);
router.use("/hotel-admin/users", hotelUsersRoutes);
router.use("/hotel-admin/roles", hotelRolesRoutes);
router.use("/hotel-admin/settings", hotelSettingsRoutes);

export default router;
