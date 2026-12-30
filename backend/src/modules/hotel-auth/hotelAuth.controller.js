import { sendSuccess } from "../../common/utils/response.js";
import { MESSAGES } from "../../common/constants/messages.js";
import { extractRequestMeta, revokeSessionById } from "../../common/utils/session.util.js";
import * as hotelAuthService from "./hotelAuth.service.js";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 24 * 60 * 60 * 1000,
};

export const signup = async (req, res, next) => {
  try {
    const meta = extractRequestMeta(req);
    const { token, ...result } = await hotelAuthService.signupHotelAndAdmin(req.body, meta);
    res.cookie("hotelAdminToken", token, COOKIE_OPTIONS);
    return sendSuccess(res, result, MESSAGES.AUTH.SIGNUP_SUCCESS, 201);
  } catch (error) {
    next(error);
  }
};

export const checkSlug = async (req, res, next) => {
  try {
    const data = await hotelAuthService.checkHotelSlugAvailability(req.query.slug);
    return sendSuccess(res, data, "Slug availability checked");
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const meta = extractRequestMeta(req);
    const { token, ...result } = await hotelAuthService.loginHotelStaff(req.body, meta);
    res.cookie("hotelAdminToken", token, COOKIE_OPTIONS);
    return sendSuccess(res, result, MESSAGES.AUTH.LOGIN_SUCCESS);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const result = await hotelAuthService.getHotelStaffProfile(req.hotelUser.sub);
    return sendSuccess(res, result, MESSAGES.AUTH.PROFILE_FETCHED);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    if (req.hotelUser?.sessionId) {
      await revokeSessionById(req.hotelUser.sessionId, "user_logout");
    }
    res.clearCookie("hotelAdminToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    return sendSuccess(res, null, MESSAGES.AUTH.LOGOUT_SUCCESS);
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    await hotelAuthService.forgotPassword(req.body);
    return sendSuccess(res, { sent: true }, MESSAGES.AUTH.RESET_OTP_SENT);
  } catch (error) {
    next(error);
  }
};

export const verifyResetOtp = async (req, res, next) => {
  try {
    const data = await hotelAuthService.verifyResetOtp(req.body);
    return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_VERIFIED);
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    await hotelAuthService.resetPassword(req.body);
    return sendSuccess(res, { reset: true }, MESSAGES.AUTH.PASSWORD_RESET_SUCCESS);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await hotelAuthService.updateOwnProfile(req.hotelUser.sub, req.body);
    return sendSuccess(res, user, MESSAGES.AUTH.PROFILE_UPDATED);
  } catch (error) {
    next(error);
  }
};

export const updateAvatar = async (req, res, next) => {
  try {
    const user = await hotelAuthService.updateOwnAvatar(req.hotelUser.sub, req.file);
    return sendSuccess(res, user, MESSAGES.AUTH.PROFILE_UPDATED);
  } catch (error) {
    next(error);
  }
};

export const sendCurrentContactOtp = async (req, res, next) => {
  try {
    const data = await hotelAuthService.sendCurrentContactOtp(req.hotelUser.sub, req.body);
    return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_SENT);
  } catch (error) {
    next(error);
  }
};

export const verifyCurrentContactOtp = async (req, res, next) => {
  try {
    const data = await hotelAuthService.verifyCurrentContactOtp(req.hotelUser.sub, req.body);
    return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_VERIFIED);
  } catch (error) {
    next(error);
  }
};

export const sendNewContactOtp = async (req, res, next) => {
  try {
    const data = await hotelAuthService.sendNewContactOtp(req.hotelUser.sub, req.body);
    return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_SENT);
  } catch (error) {
    next(error);
  }
};

export const verifyNewContactOtp = async (req, res, next) => {
  try {
    const data = await hotelAuthService.verifyNewContactOtp(req.hotelUser.sub, req.body);
    return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_VERIFIED);
  } catch (error) {
    next(error);
  }
};

export const sendPasswordChangeOtp = async (req, res, next) => {
  try {
    const data = await hotelAuthService.sendPasswordChangeOtp(req.hotelUser.sub, req.body);
    return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_SENT);
  } catch (error) {
    next(error);
  }
};

export const verifyPasswordChangeOtp = async (req, res, next) => {
  try {
    const data = await hotelAuthService.verifyPasswordChangeOtp(req.hotelUser.sub, req.body);
    return sendSuccess(res, data, MESSAGES.AUTH.CONTACT_OTP_VERIFIED);
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const data = await hotelAuthService.changeOwnPassword(
      req.hotelUser.sub,
      req.body,
      req.hotelUser.sessionId || null
    );
    return sendSuccess(res, data, MESSAGES.AUTH.PASSWORD_CHANGED);
  } catch (error) {
    next(error);
  }
};

export const getSessions = async (req, res, next) => {
  try {
    const data = await hotelAuthService.getMySessions(
      req.hotelUser.sub,
      req.hotelUser.sessionId || null
    );
    return sendSuccess(res, data, MESSAGES.AUTH.SESSIONS_FETCHED);
  } catch (error) {
    next(error);
  }
};

export const revokeSession = async (req, res, next) => {
  try {
    const data = await hotelAuthService.revokeMySession(req.hotelUser.sub, req.params.sessionId);
    if (req.hotelUser.sessionId === req.params.sessionId) {
      res.clearCookie("hotelAdminToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });
    }
    return sendSuccess(res, data, MESSAGES.AUTH.SESSION_REVOKED);
  } catch (error) {
    next(error);
  }
};

export const revokeOtherSessions = async (req, res, next) => {
  try {
    const data = await hotelAuthService.revokeOtherMySessions(
      req.hotelUser.sub,
      req.hotelUser.sessionId || null
    );
    return sendSuccess(res, data, MESSAGES.AUTH.OTHER_SESSIONS_REVOKED);
  } catch (error) {
    next(error);
  }
};

export const getLoginHistory = async (req, res, next) => {
  try {
    const data = await hotelAuthService.getMyLoginHistory(req.hotelUser.sub, req.query);
    return sendSuccess(res, data, MESSAGES.AUTH.LOGIN_HISTORY_FETCHED);
  } catch (error) {
    next(error);
  }
};
