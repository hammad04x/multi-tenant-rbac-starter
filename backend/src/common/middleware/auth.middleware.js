import jwt from "jsonwebtoken";
import { sendError } from "../utils/response.js";
import { MESSAGES } from "../constants/messages.js";
import { getEffectiveRolePermissions } from "../utils/permission.util.js";
import { isStaffSessionActive } from "../utils/session.util.js";

const extractToken = (req, cookieName) => {
  if (req.cookies?.[cookieName]) {
    return req.cookies[cookieName];
  }
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.split(" ")[1];
};

const verifyJwt =
  ({ cookieName, allowedRoles = [], requestProperty, checkSession = false }) =>
  async (req, res, next) => {
    const token = extractToken(req, cookieName);

    if (!token) {
      return sendError(res, MESSAGES.AUTH.TOKEN_REQUIRED, 401);
    }

    if (!process.env.JWT_SECRET) {
      return sendError(res, MESSAGES.COMMON.INTERNAL_ERROR, 500);
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
        return sendError(res, MESSAGES.AUTH.UNAUTHORIZED, 403);
      }

      if (checkSession && decoded.sessionId) {
        const active = await isStaffSessionActive(decoded.sessionId);
        if (!active) {
          res.clearCookie(cookieName, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
          });
          return sendError(res, MESSAGES.AUTH.TOKEN_EXPIRED, 401);
        }
      }

      req[requestProperty] = decoded;
      next();
    } catch (err) {
      res.clearCookie(cookieName, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });

      if (err.name === "TokenExpiredError") {
        return sendError(res, MESSAGES.AUTH.TOKEN_EXPIRED, 401);
      }

      return sendError(res, MESSAGES.AUTH.TOKEN_INVALID, 401);
    }
  };

export const verifyAdminToken = verifyJwt({
  cookieName: "adminToken",
  allowedRoles: ["admin"],
  requestProperty: "adminUser",
});

export const verifyHotelAdminToken = verifyJwt({
  cookieName: "hotelAdminToken",
  requestProperty: "hotelUser",
  checkSession: true,
});

/**
 * Backend RBAC guard: verifies that the authenticated hotel staff's role
 * has the requested CRUD permission (`canRead` | `canCreate` | `canUpdate` | `canDelete`)
 * on `moduleKey`.
 */
export const requirePermission = (moduleKey, action = "canRead") => async (req, res, next) => {
  try {
    const hotelUser = req.hotelUser;
    if (!hotelUser?.sub || !hotelUser?.hotelId || !hotelUser?.roleId) {
      return sendError(res, MESSAGES.AUTH.UNAUTHORIZED, 401);
    }

    if (hotelUser.role === "hotel_admin") {
      return next();
    }

    const permissions = await getEffectiveRolePermissions(hotelUser.hotelId, hotelUser.roleId);
    const modPerm = permissions.find((p) => p.moduleKey === moduleKey);

    if (!modPerm || !modPerm[action]) {
      return sendError(res, MESSAGES.AUTH.PERMISSION_DENIED, 403);
    }

    req.hotelPermissions = permissions;
    next();
  } catch (err) {
    next(err);
  }
};

export const verifySuperAdmin = verifyAdminToken;
export const verifyAdmin = verifyAdminToken;

export default verifyAdminToken;
