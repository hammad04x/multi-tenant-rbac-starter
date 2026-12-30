import { sendSuccess } from "../../common/utils/response.js";
import * as authService from "./auth.service.js";

export const signup = async (req, res, next) => {
  try {
    const { token, ...result } = await authService.signupAdmin(req.body);

    res.cookie("adminToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return sendSuccess(res, result, "Admin account created successfully", 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { token, ...result } = await authService.loginAdmin(req.body);

    res.cookie("adminToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return sendSuccess(res, result, "Login successful");
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const result = await authService.getProfile(req.adminUser.sub);
    return sendSuccess(res, result, "Admin user fetched successfully");
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    res.clearCookie("adminToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    return sendSuccess(res, null, "Logged out successfully");
  } catch (error) {
    next(error);
  }
};
