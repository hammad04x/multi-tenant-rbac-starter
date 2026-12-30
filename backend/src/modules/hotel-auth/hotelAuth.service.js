import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import slugify from "slugify";
import prisma from "../../config/prisma.js";
import { MESSAGES } from "../../common/constants/messages.js";
import {
  BadRequestError,
  ConflictError,
  InternalServerError,
  UnauthorizedError,
} from "../../common/utils/CustomError.js";
import { decryptFrontendPassword, hashPassword } from "../../common/utils/crypto.util.js";
import { getEffectiveRolePermissions } from "../../common/utils/permission.util.js";
import { sendMail } from "../../common/utils/mail.util.js";
import {
  assertVerifiedTokenExists,
  consumeVerifiedToken,
  createOtpWithCooldown,
  MAX_PASSWORD_ATTEMPTS,
  OTP_EXPIRY_MINUTES,
  verifyOtpAndIssueToken,
} from "../../common/utils/otp.util.js";
import { addSlugToBloom, checkSlugWithBloom } from "../../common/utils/bloomFilter.util.js";
import { deleteCloudinaryImage, uploadImageBuffer } from "../../common/utils/cloudinary.util.js";
import { STORAGE_FOLDERS } from "../../config/storage.js";
import {
  createStaffSession,
  parseExpiryToDate,
  recordLoginHistory,
  revokeAllStaffSessions,
} from "../../common/utils/session.util.js";
import { buildPaginationMeta, getPagination } from "../../common/utils/pagination.util.js";

const buildIdentifierWhere = (rawIdentifier) => {
  const trimmed = (rawIdentifier || "").trim();
  if (/^[6-9]\d{9}$/.test(trimmed)) {
    return { phone: trimmed, isDeleted: false };
  }
  return { email: trimmed.toLowerCase(), isDeleted: false };
};

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new InternalServerError("JWT secret is not configured");
  }
  return process.env.JWT_SECRET;
};

const getTokenExpiry = () => process.env.JWT_EXPIRES_IN || "1d";

const formatHotelStaff = (staff, permissions) => ({
  id: staff.id,
  name: staff.name,
  email: staff.email,
  phone: staff.phone || null,
  avatarUrl: staff.avatarUrl || null,
  employeeCode: staff.employeeCode || null,
  department: staff.department || null,
  designation: staff.designation || null,
  shift: staff.shift || null,
  isPasswordChangeBlocked: Boolean(staff.isPasswordChangeBlocked),
  failedPasswordChangeAttempts: staff.failedPasswordChangeAttempts || 0,
  createdAt: staff.createdAt || null,
  hotelId: staff.hotelId,
  hotel: staff.hotel
    ? {
        id: staff.hotel.id,
        name: staff.hotel.name,
        city: staff.hotel.city,
        logoUrl: staff.hotel.logoUrl || null,
      }
    : null,
  role: staff.role ? { id: staff.role.id, roleName: staff.role.roleName, roleCode: staff.role.roleCode } : null,
  permissions,
});

const signStaffToken = (staff, sessionId = null) =>
  jwt.sign(
    {
      sub: staff.id,
      email: staff.email,
      hotelId: staff.hotelId,
      roleId: staff.roleId,
      role: staff.role.roleCode,
      ...(sessionId ? { sessionId } : {}),
    },
    getJwtSecret(),
    { expiresIn: getTokenExpiry() }
  );

const generateUniqueHotelSlug = async (hotelName) => {
  const baseSlug = slugify(hotelName, { lower: true, strict: true }) || "hotel";
  const existing = await prisma.hotel.findMany({
    where: { slug: { startsWith: baseSlug } },
    select: { slug: true },
  });

  if (existing.length === 0) return baseSlug;

  const slugSet = new Set(existing.map((h) => h.slug));
  if (!slugSet.has(baseSlug)) return baseSlug;

  let maxNum = 0;
  const escaped = baseSlug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`^${escaped}-(\\d+)$`);
  for (const s of slugSet) {
    const match = regex.exec(s);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }

  return `${baseSlug}-${String(maxNum + 1).padStart(3, "0")}`;
};

export const checkHotelSlugAvailability = async (rawSlug) => {
  const normalized = slugify(rawSlug || "", { lower: true, strict: true });
  if (!normalized || normalized.length < 2) {
    return { slug: normalized, available: false, reason: "Slug must be at least 2 characters" };
  }
  return checkSlugWithBloom(normalized, prisma);
};

export const signupHotelAndAdmin = async (payload, meta = {}) => {
  const normalizedEmail = payload.email.trim().toLowerCase();
  const slug = slugify(payload.slug || payload.hotelName, { lower: true, strict: true }) || "hotel";

  const slugCheck = await checkSlugWithBloom(slug, prisma);
  if (!slugCheck.available) {
    throw new ConflictError(MESSAGES.HOTEL.SLUG_EXISTS);
  }

  const existingUser = await prisma.hotelStaff.findUnique({
    where: { email: normalizedEmail },
  });
  if (existingUser) {
    throw new ConflictError(MESSAGES.AUTH.EMAIL_EXISTS);
  }

  const hotelAdminRole = await prisma.role.findUnique({
    where: { roleCode: "hotel_admin" },
  });
  if (!hotelAdminRole) {
    throw new InternalServerError("Default Hotel Admin role not configured");
  }

  const plainPassword = decryptFrontendPassword(payload.password);
  const passwordHash = await hashPassword(plainPassword);

  const createdStaff = await prisma.$transaction(async (tx) => {
    const hotel = await tx.hotel.create({
      data: {
        name: payload.hotelName,
        slug,
        phone: payload.hotelPhone || null,
        email: payload.hotelEmail ? payload.hotelEmail.trim().toLowerCase() : null,
        address: payload.address || null,
        landmark: payload.landmark || null,
        city: payload.city,
        state: payload.state,
        country: payload.country || "India",
        pincode: payload.pincode,
        latitude: payload.latitude ?? null,
        longitude: payload.longitude ?? null,
        createdBy: "self_signup",
      },
    });

    return tx.hotelStaff.create({
      data: {
        name: payload.name,
        email: normalizedEmail,
        phone: payload.phone || null,
        passwordHash,
        hotelId: hotel.id,
        roleId: hotelAdminRole.id,
        employeeCode: "EMP-001",
        department: "Management",
        designation: "Hotel Admin",
        createdBy: "self_signup",
      },
      include: {
        hotel: { select: { id: true, name: true, city: true } },
        role: { select: { id: true, roleName: true, roleCode: true } },
      },
    });
  });

  await addSlugToBloom(slug);

  const expiresIn = getTokenExpiry();
  const session = await createStaffSession({
    staffId: createdStaff.id,
    hotelId: createdStaff.hotelId,
    meta,
    expiresAt: parseExpiryToDate(expiresIn),
  });

  await recordLoginHistory({
    hotelId: createdStaff.hotelId,
    staffId: createdStaff.id,
    identifier: createdStaff.email,
    status: "SUCCESS",
    meta,
  });

  const permissions = await getEffectiveRolePermissions(createdStaff.hotelId, createdStaff.roleId);
  const token = signStaffToken(createdStaff, session.id);

  return {
    token,
    tokenType: "Bearer",
    expiresIn,
    user: formatHotelStaff(createdStaff, permissions),
  };
};

export const loginHotelStaff = async ({ identifier, email, password }, meta = {}) => {
  const rawIdentifier = (identifier ?? email ?? "").trim();
  const where = buildIdentifierWhere(rawIdentifier);

  const staff = await prisma.hotelStaff.findFirst({
    where,
    include: {
      hotel: { select: { id: true, name: true, city: true, isActive: true, isDeleted: true } },
      role: { select: { id: true, roleName: true, roleCode: true } },
    },
  });

  if (!staff || !staff.isActive || !staff.hotel || staff.hotel.isDeleted || !staff.hotel.isActive) {
    await recordLoginHistory({
      hotelId: staff?.hotelId || null,
      staffId: staff?.id || null,
      identifier: rawIdentifier,
      status: "FAILED",
      failureReason: !staff
        ? "Account not found"
        : !staff.isActive
          ? "Staff account is inactive"
          : "Hotel account is inactive",
      meta,
    });
    throw new UnauthorizedError(MESSAGES.AUTH.INVALID_CREDENTIALS);
  }

  if (staff.isLoginBlocked) {
    await recordLoginHistory({
      hotelId: staff.hotelId,
      staffId: staff.id,
      identifier: rawIdentifier,
      status: "FAILED",
      failureReason: "Account locked after 5 failed attempts",
      meta,
    });
    throw new UnauthorizedError(MESSAGES.AUTH.ACCOUNT_LOCKED);
  }

  const plainPassword = decryptFrontendPassword(password);
  const isMatch = await bcrypt.compare(plainPassword, staff.passwordHash);
  if (!isMatch) {
    const nextAttempts = (staff.failedLoginAttempts || 0) + 1;
    const shouldLock = nextAttempts >= MAX_PASSWORD_ATTEMPTS;

    await prisma.hotelStaff.update({
      where: { id: staff.id },
      data: {
        failedLoginAttempts: nextAttempts,
        ...(shouldLock ? { isLoginBlocked: true, loginBlockedAt: new Date() } : {}),
      },
    });

    await recordLoginHistory({
      hotelId: staff.hotelId,
      staffId: staff.id,
      identifier: rawIdentifier,
      status: "FAILED",
      failureReason: shouldLock
        ? "Account locked after 5 failed attempts"
        : `Invalid password (${MAX_PASSWORD_ATTEMPTS - nextAttempts} attempt(s) remaining)`,
      meta,
    });

    if (shouldLock) {
      throw new UnauthorizedError(MESSAGES.AUTH.ACCOUNT_LOCKED);
    }

    throw new UnauthorizedError(
      `Invalid email or password (${MAX_PASSWORD_ATTEMPTS - nextAttempts} attempt(s) remaining)`
    );
  }

  await prisma.hotelStaff.update({
    where: { id: staff.id },
    data: {
      lastLoginAt: new Date(),
      failedLoginAttempts: 0,
      isLoginBlocked: false,
      loginBlockedAt: null,
    },
  });

  const expiresIn = getTokenExpiry();
  const session = await createStaffSession({
    staffId: staff.id,
    hotelId: staff.hotelId,
    meta,
    expiresAt: parseExpiryToDate(expiresIn),
  });

  await recordLoginHistory({
    hotelId: staff.hotelId,
    staffId: staff.id,
    identifier: rawIdentifier,
    status: "SUCCESS",
    meta,
  });

  const permissions = await getEffectiveRolePermissions(staff.hotelId, staff.roleId);
  const token = signStaffToken(staff, session.id);

  return {
    token,
    tokenType: "Bearer",
    expiresIn,
    user: formatHotelStaff(staff, permissions),
  };
};

export const forgotPassword = async ({ identifier }) => {
  const where = buildIdentifierWhere(identifier);

  const staff = await prisma.hotelStaff.findFirst({
    where,
    include: {
      hotel: { select: { id: true, name: true, isActive: true, isDeleted: true } },
    },
  });

  if (
    !staff ||
    !staff.isActive ||
    staff.isLoginBlocked ||
    !staff.hotel ||
    staff.hotel.isDeleted ||
    !staff.hotel.isActive
  ) {
    return { sent: true };
  }

  const isPhone = /^[6-9]\d{9}$/.test((identifier || "").trim());
  const target = isPhone ? staff.phone : staff.email;

  const { otp } = await createOtpWithCooldown(prisma, {
    staffId: staff.id,
    type: "RESET_PASSWORD",
    target,
  });

  if (isPhone) {
    console.log(`\n[PHONE OTP] (Forgot Password) To ${target}: ${otp}\n`);
    return { sent: true };
  }

  await sendMail({
    to: staff.email,
    subject: `${staff.hotel.name} — Password Reset Code`,
    text: `Hello ${staff.name},\n\nYour password reset code is: ${otp}\nThis code will expire in ${OTP_EXPIRY_MINUTES} minutes.\n\nIf you did not request this, please ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #172554; margin: 0 0 12px;">Password Reset Request</h2>
        <p style="color: #334155; font-size: 14px; line-height: 1.5;">
          Hello <strong>${staff.name}</strong>,
        </p>
        <p style="color: #334155; font-size: 14px; line-height: 1.5;">
          Use the 6-digit verification code below to reset your password for <strong>${staff.hotel.name}</strong>:
        </p>
        <div style="margin: 20px 0; padding: 14px; background: #f1f5f9; border-radius: 6px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #172554;">
          ${otp}
        </div>
        <p style="color: #64748b; font-size: 12px;">
          This code expires in ${OTP_EXPIRY_MINUTES} minutes. If you didn't request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  });

  return { sent: true };
};

export const verifyResetOtp = async ({ identifier, otp }) => {
  const where = buildIdentifierWhere(identifier);

  const staff = await prisma.hotelStaff.findFirst({
    where,
    include: {
      hotel: { select: { id: true, isActive: true, isDeleted: true } },
    },
  });

  if (
    !staff ||
    !staff.isActive ||
    staff.isLoginBlocked ||
    !staff.hotel ||
    staff.hotel.isDeleted ||
    !staff.hotel.isActive
  ) {
    throw new BadRequestError(MESSAGES.AUTH.RESET_OTP_INVALID);
  }

  const { verificationId } = await verifyOtpAndIssueToken({
    staffId: staff.id,
    type: "RESET_PASSWORD",
    otp,
    errorMessage: MESSAGES.AUTH.RESET_OTP_INVALID,
  });

  return { verified: true, verificationId };
};

export const resetPassword = async ({ identifier, verificationId, newPassword }) => {
  const where = buildIdentifierWhere(identifier);

  const staff = await prisma.hotelStaff.findFirst({
    where,
    include: {
      hotel: { select: { id: true, isActive: true, isDeleted: true } },
    },
  });

  if (!staff || !staff.isActive || !staff.hotel || staff.hotel.isDeleted || !staff.hotel.isActive) {
    throw new BadRequestError(MESSAGES.AUTH.RESET_OTP_INVALID);
  }

  await consumeVerifiedToken({
    verificationId,
    staffId: staff.id,
    type: "RESET_PASSWORD",
    errorMessage: MESSAGES.AUTH.RESET_OTP_INVALID,
  });

  const plainPassword = decryptFrontendPassword(newPassword);
  const isSameAsCurrent = await bcrypt.compare(plainPassword, staff.passwordHash);
  if (isSameAsCurrent) {
    throw new BadRequestError("New password must be different from your current password");
  }
  const passwordHash = await hashPassword(plainPassword);

  await prisma.hotelStaff.update({
    where: { id: staff.id },
    data: {
      passwordHash,
      failedPasswordChangeAttempts: 0,
      isPasswordChangeBlocked: false,
      updatedBy: staff.id,
    },
  });

  await revokeAllStaffSessions(staff.id, { reason: "password_reset" });

  return { reset: true };
};

export const updateOwnAvatar = async (staffId, file) => {
  if (!file?.buffer) {
    throw new BadRequestError("Please select an image file to upload");
  }

  const staff = await prisma.hotelStaff.findFirst({
    where: { id: staffId, isDeleted: false, isActive: true },
    select: { id: true, avatarUrl: true },
  });
  if (!staff) {
    throw new UnauthorizedError(MESSAGES.AUTH.USER_NOT_FOUND);
  }

  const uploaded = await uploadImageBuffer(file.buffer, {
    folder: STORAGE_FOLDERS.AVATARS,
  });

  if (staff.avatarUrl) {
    await deleteCloudinaryImage(staff.avatarUrl);
  }

  const updated = await prisma.hotelStaff.update({
    where: { id: staffId },
    data: { avatarUrl: uploaded.url, updatedBy: staffId },
    include: {
      hotel: { select: { id: true, name: true, city: true, logoUrl: true } },
      role: { select: { id: true, roleName: true, roleCode: true } },
    },
  });

  const permissions = await getEffectiveRolePermissions(updated.hotelId, updated.roleId);
  return formatHotelStaff(updated, permissions);
};

export const getHotelStaffProfile = async (staffId) => {
  const staff = await prisma.hotelStaff.findFirst({
    where: { id: staffId, isDeleted: false, isActive: true },
    include: {
      hotel: { select: { id: true, name: true, city: true, logoUrl: true } },
      role: { select: { id: true, roleName: true, roleCode: true } },
    },
  });

  if (!staff) {
    throw new UnauthorizedError(MESSAGES.AUTH.USER_NOT_FOUND);
  }

  const permissions = await getEffectiveRolePermissions(staff.hotelId, staff.roleId);
  return formatHotelStaff(staff, permissions);
};

const dispatchContactOtp = async ({ type, target, name, hotelName, otp, stepLabel }) => {
  if (type === "phone") {
    console.log(`\n[PHONE OTP] (${stepLabel}) To ${target}: ${otp}\n`);
    return;
  }

  await sendMail({
    to: target,
    subject: `${hotelName || "HotelSuite"} — ${stepLabel} Verification Code`,
    text: `Hello ${name},\n\nYour ${stepLabel.toLowerCase()} verification code is: ${otp}\nThis code will expire in 10 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #172554; margin: 0 0 12px;">${stepLabel} Verification</h2>
        <p style="color: #334155; font-size: 14px; line-height: 1.5;">
          Hello <strong>${name}</strong>, use the 6-digit code below to verify your email address:
        </p>
        <div style="margin: 20px 0; padding: 14px; background: #f1f5f9; border-radius: 6px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #172554;">
          ${otp}
        </div>
        <p style="color: #64748b; font-size: 12px;">This code expires in 10 minutes.</p>
      </div>
    `,
  });
};

export const sendCurrentContactOtp = async (staffId, { type }) => {
  const staff = await prisma.hotelStaff.findFirst({
    where: { id: staffId, isDeleted: false, isActive: true },
    include: { hotel: { select: { name: true } } },
  });
  if (!staff) {
    throw new UnauthorizedError(MESSAGES.AUTH.USER_NOT_FOUND);
  }

  if (type === "phone" && !staff.phone) {
    return { skipCurrentVerification: true };
  }

  const target = type === "email" ? staff.email : staff.phone;
  const otpType = type === "email" ? "VERIFY_CURRENT_EMAIL" : "VERIFY_CURRENT_PHONE";
  const { otp } = await createOtpWithCooldown({
    staffId: staff.id,
    type: otpType,
    target,
  });

  await dispatchContactOtp({
    type,
    target,
    name: staff.name,
    hotelName: staff.hotel?.name,
    otp,
    stepLabel: type === "email" ? "Current Email" : "Current Mobile",
  });

  return { skipCurrentVerification: false, target };
};

export const verifyCurrentContactOtp = async (staffId, { type, otp }) => {
  const otpType = type === "email" ? "VERIFY_CURRENT_EMAIL" : "VERIFY_CURRENT_PHONE";
  const { verificationId } = await verifyOtpAndIssueToken({
    staffId,
    type: otpType,
    otp,
    errorMessage: MESSAGES.AUTH.CONTACT_OTP_INVALID,
  });

  return { verified: true, currentVerificationId: verificationId };
};

export const sendNewContactOtp = async (staffId, { type, value, currentVerificationId }) => {
  const staff = await prisma.hotelStaff.findFirst({
    where: { id: staffId, isDeleted: false, isActive: true },
    include: { hotel: { select: { name: true } } },
  });
  if (!staff) {
    throw new UnauthorizedError(MESSAGES.AUTH.USER_NOT_FOUND);
  }

  const needsCurrentCheck = type === "email" || Boolean(staff.phone);
  if (needsCurrentCheck) {
    const currentOtpType = type === "email" ? "VERIFY_CURRENT_EMAIL" : "VERIFY_CURRENT_PHONE";
    await assertVerifiedTokenExists({
      verificationId: currentVerificationId,
      staffId,
      type: currentOtpType,
      errorMessage: MESSAGES.AUTH.CONTACT_OTP_INVALID,
    });
  }

  const normalizedValue = type === "email" ? value.trim().toLowerCase() : value.trim();
  const currentValue = type === "email" ? staff.email : staff.phone;
  if (currentValue === normalizedValue) {
    throw new BadRequestError(MESSAGES.AUTH.SAME_CONTACT_VALUE);
  }

  const duplicate = await prisma.hotelStaff.findFirst({
    where: {
      id: { not: staff.id },
      ...(type === "email" ? { email: normalizedValue } : { phone: normalizedValue }),
    },
    select: { id: true },
  });
  if (duplicate) {
    throw new ConflictError(
      type === "email" ? MESSAGES.AUTH.EMAIL_EXISTS : MESSAGES.AUTH.PHONE_EXISTS
    );
  }

  const newOtpType = type === "email" ? "VERIFY_NEW_EMAIL" : "VERIFY_NEW_PHONE";
  const { otp } = await createOtpWithCooldown({
    staffId: staff.id,
    type: newOtpType,
    target: normalizedValue,
  });

  await dispatchContactOtp({
    type,
    target: normalizedValue,
    name: staff.name,
    hotelName: staff.hotel?.name,
    otp,
    stepLabel: type === "email" ? "New Email" : "New Mobile",
  });

  return { sent: true, target: normalizedValue };
};

export const verifyNewContactOtp = async (staffId, { type, value, otp }) => {
  const normalizedValue = type === "email" ? value.trim().toLowerCase() : value.trim();
  const newOtpType = type === "email" ? "VERIFY_NEW_EMAIL" : "VERIFY_NEW_PHONE";

  const { verificationId } = await verifyOtpAndIssueToken({
    staffId,
    type: newOtpType,
    otp,
    expectedTarget: normalizedValue,
    errorMessage: MESSAGES.AUTH.CONTACT_OTP_INVALID,
  });

  return {
    verified: true,
    verificationId,
    type,
    value: normalizedValue,
  };
};

export const updateOwnProfile = async (
  staffId,
  {
    name,
    department,
    designation,
    shift,
    emailVerificationId,
    newEmail,
    phoneVerificationId,
    newPhone,
  }
) => {
  const updateData = {
    name: name.trim(),
    ...(department !== undefined && { department: department ? department.trim() : null }),
    ...(designation !== undefined && { designation: designation ? designation.trim() : null }),
    ...(shift !== undefined && { shift: shift ? shift.trim() : null }),
    updatedBy: staffId,
  };

  if (emailVerificationId && newEmail) {
    const normalizedEmail = newEmail.trim().toLowerCase();
    await consumeVerifiedToken({
      verificationId: emailVerificationId,
      staffId,
      type: "VERIFY_NEW_EMAIL",
      expectedTarget: normalizedEmail,
      errorMessage: MESSAGES.AUTH.CONTACT_OTP_INVALID,
    });

    const dupEmail = await prisma.hotelStaff.findFirst({
      where: { id: { not: staffId }, email: normalizedEmail },
      select: { id: true },
    });
    if (dupEmail) {
      throw new ConflictError(MESSAGES.AUTH.EMAIL_EXISTS);
    }

    updateData.email = normalizedEmail;
  }

  if (phoneVerificationId && newPhone) {
    const normalizedPhone = newPhone.trim();
    await consumeVerifiedToken({
      verificationId: phoneVerificationId,
      staffId,
      type: "VERIFY_NEW_PHONE",
      expectedTarget: normalizedPhone,
      errorMessage: MESSAGES.AUTH.CONTACT_OTP_INVALID,
    });

    const dupPhone = await prisma.hotelStaff.findFirst({
      where: { id: { not: staffId }, phone: normalizedPhone },
      select: { id: true },
    });
    if (dupPhone) {
      throw new ConflictError(MESSAGES.AUTH.PHONE_EXISTS);
    }

    updateData.phone = normalizedPhone;
  }

  const updated = await prisma.hotelStaff.update({
    where: { id: staffId },
    data: updateData,
    include: {
      hotel: { select: { id: true, name: true, city: true } },
      role: { select: { id: true, roleName: true, roleCode: true } },
    },
  });

  const permissions = await getEffectiveRolePermissions(updated.hotelId, updated.roleId);
  return formatHotelStaff(updated, permissions);
};

export const sendPasswordChangeOtp = async (staffId, { channel }) => {
  const staff = await prisma.hotelStaff.findFirst({
    where: { id: staffId, isDeleted: false, isActive: true },
    include: { hotel: { select: { name: true } } },
  });
  if (!staff) {
    throw new UnauthorizedError(MESSAGES.AUTH.USER_NOT_FOUND);
  }

  if (channel === "phone" && !staff.phone) {
    throw new BadRequestError("No mobile number is linked to your account");
  }

  const target = channel === "email" ? staff.email : staff.phone;
  const { otp } = await createOtpWithCooldown({
    staffId: staff.id,
    type: "RESET_PASSWORD",
    target,
  });

  await dispatchContactOtp({
    type: channel,
    target,
    name: staff.name,
    hotelName: staff.hotel?.name,
    otp,
    stepLabel: "Password Change",
  });

  return { sent: true, channel, target };
};

export const verifyPasswordChangeOtp = async (staffId, { otp }) => {
  const { verificationId } = await verifyOtpAndIssueToken({
    staffId,
    type: "RESET_PASSWORD",
    otp,
    errorMessage: MESSAGES.AUTH.RESET_OTP_INVALID,
  });

  return { verified: true, verificationId };
};

export const changeOwnPassword = async (
  staffId,
  { mode, currentPassword, otpVerificationId, newPassword },
  currentSessionId = null
) => {
  const staff = await prisma.hotelStaff.findFirst({
    where: { id: staffId, isDeleted: false, isActive: true },
  });
  if (!staff) {
    throw new UnauthorizedError(MESSAGES.AUTH.USER_NOT_FOUND);
  }

  if (mode === "old_password") {
    if (
      staff.isPasswordChangeBlocked ||
      (staff.failedPasswordChangeAttempts || 0) >= MAX_PASSWORD_ATTEMPTS
    ) {
      throw new BadRequestError(MESSAGES.AUTH.PASSWORD_CHANGE_BLOCKED);
    }

    const plainCurrent = decryptFrontendPassword(currentPassword);
    const isMatch = await bcrypt.compare(plainCurrent, staff.passwordHash);
    if (!isMatch) {
      const nextAttempts = (staff.failedPasswordChangeAttempts || 0) + 1;
      const shouldBlock = nextAttempts >= MAX_PASSWORD_ATTEMPTS;

      await prisma.hotelStaff.update({
        where: { id: staff.id },
        data: {
          failedPasswordChangeAttempts: nextAttempts,
          ...(shouldBlock ? { isPasswordChangeBlocked: true } : {}),
        },
      });

      if (shouldBlock) {
        throw new BadRequestError(MESSAGES.AUTH.PASSWORD_CHANGE_BLOCKED);
      }

      throw new BadRequestError(
        `Current password is incorrect (${MAX_PASSWORD_ATTEMPTS - nextAttempts} attempt(s) remaining)`
      );
    }
  } else {
    await consumeVerifiedToken({
      verificationId: otpVerificationId,
      staffId: staff.id,
      type: "RESET_PASSWORD",
      errorMessage: MESSAGES.AUTH.RESET_OTP_INVALID,
    });
  }

  const plainNew = decryptFrontendPassword(newPassword);
  const isSameAsCurrent = await bcrypt.compare(plainNew, staff.passwordHash);
  if (isSameAsCurrent) {
    throw new BadRequestError("New password must be different from your current password");
  }
  const passwordHash = await hashPassword(plainNew);

  await prisma.hotelStaff.update({
    where: { id: staff.id },
    data: {
      passwordHash,
      failedPasswordChangeAttempts: 0,
      isPasswordChangeBlocked: false,
      updatedBy: staff.id,
    },
  });

  await revokeAllStaffSessions(staff.id, {
    exceptSessionId: currentSessionId,
    reason: "password_changed",
  });

  return { changed: true };
};

export const getMySessions = async (staffId, currentSessionId = null) => {
  const sessions = await prisma.userSession.findMany({
    where: {
      staffId,
      isActive: true,
      expiresAt: { gt: new Date() },
    },
    orderBy: [{ lastActiveAt: "desc" }],
    select: {
      id: true,
      device: true,
      browser: true,
      os: true,
      ipAddress: true,
      lastActiveAt: true,
      expiresAt: true,
      createdAt: true,
    },
  });

  return sessions.map((s) => ({
    ...s,
    isCurrent: Boolean(currentSessionId && s.id === currentSessionId),
  }));
};

export const revokeMySession = async (staffId, sessionId) => {
  const existing = await prisma.userSession.findFirst({
    where: { id: sessionId, staffId, isActive: true },
    select: { id: true },
  });
  if (!existing) {
    throw new BadRequestError(MESSAGES.AUTH.SESSION_NOT_FOUND);
  }

  const { revokeSessionById } = await import("../../common/utils/session.util.js");
  await revokeSessionById(sessionId, "user_revoked");
  return { revoked: true, sessionId };
};

export const revokeOtherMySessions = async (staffId, currentSessionId = null) => {
  const count = await revokeAllStaffSessions(staffId, {
    exceptSessionId: currentSessionId,
    reason: "user_revoked_others",
  });
  return { revokedCount: count };
};

export const getMyLoginHistory = async (staffId, query = {}) => {
  const { pageNo, pageSize, skip, take } = getPagination(query);
  const statusFilter = (query.status || "").toUpperCase();

  const where = {
    staffId,
    ...(statusFilter === "SUCCESS" || statusFilter === "FAILED" ? { status: statusFilter } : {}),
  };

  const [totalItems, items] = await Promise.all([
    prisma.loginHistory.count({ where }),
    prisma.loginHistory.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        identifier: true,
        status: true,
        failureReason: true,
        device: true,
        browser: true,
        os: true,
        ipAddress: true,
        createdAt: true,
      },
    }),
  ]);

  const meta = buildPaginationMeta(totalItems, pageNo, pageSize);
  return {
    items,
    pagination: {
      ...meta,
      hasMore: meta.pageNo < meta.totalPages,
    },
  };
};
