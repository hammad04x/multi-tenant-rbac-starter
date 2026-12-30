import prisma from "../../config/prisma.js";
import { BadRequestError, NotFoundError } from "../../common/utils/CustomError.js";
import { MESSAGES } from "../../common/constants/messages.js";
import { sendMail } from "../../common/utils/mail.util.js";
import { deleteCloudinaryImage, uploadImageBuffer } from "../../common/utils/cloudinary.util.js";
import { STORAGE_FOLDERS } from "../../config/storage.js";
import {
  assertVerifiedTokenExists,
  consumeVerifiedToken,
  createOtpWithCooldown,
  OTP_EXPIRY_MINUTES,
  verifyAndConsumeOtp,
  verifyOtpAndIssueToken,
} from "../../common/utils/otp.util.js";

const dispatchOtp = async ({ type, target, hotelName, otp, label }) => {
  if (type === "phone") {
    console.log(`\n[PHONE OTP] (Hotel ${label}) To ${target}: ${otp}\n`);
    return;
  }

  await sendMail({
    to: target,
    subject: `${hotelName || "HotelSuite"} — ${label} Verification Code`,
    text: `Your 6-digit verification code for ${label.toLowerCase()} is: ${otp}\nThis code expires in ${OTP_EXPIRY_MINUTES} minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #172554; margin: 0 0 12px;">${label} Verification</h2>
        <p style="color: #334155; font-size: 14px; line-height: 1.5;">
          Use the 6-digit verification code below for <strong>${hotelName || "your hotel"}</strong>:
        </p>
        <div style="margin: 20px 0; padding: 14px; background: #f1f5f9; border-radius: 6px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #172554;">
          ${otp}
        </div>
        <p style="color: #64748b; font-size: 12px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
      </div>
    `,
  });
};

const formatHotelSettings = (h) => ({
  id: h.id,
  name: h.name,
  slug: h.slug,
  phone: h.phone || "",
  email: h.email || "",
  logoUrl: h.logoUrl || "",
  address: h.address || "",
  landmark: h.landmark || "",
  city: h.city,
  state: h.state,
  country: h.country,
  pincode: h.pincode,
  latitude: h.latitude !== null && h.latitude !== undefined ? Number(h.latitude) : null,
  longitude: h.longitude !== null && h.longitude !== undefined ? Number(h.longitude) : null,
  isActive: h.isActive,
  createdAt: h.createdAt,
});

export const getHotelSettings = async (hotelId) => {
  const hotel = await prisma.hotel.findFirst({
    where: { id: hotelId, isDeleted: false },
  });

  if (!hotel) {
    throw new NotFoundError(MESSAGES.HOTEL.NOT_FOUND);
  }

  return formatHotelSettings(hotel);
};

export const sendHotelSettingsOtp = async (staffId, { channel }) => {
  const staff = await prisma.hotelStaff.findFirst({
    where: { id: staffId, isDeleted: false, isActive: true },
    include: { hotel: { select: { name: true } } },
  });

  if (!staff) {
    throw new NotFoundError(MESSAGES.USER.NOT_FOUND);
  }

  if (channel === "phone" && !staff.phone) {
    throw new BadRequestError("No mobile number is linked to your account");
  }

  const target = channel === "email" ? staff.email : staff.phone;
  const { otp } = await createOtpWithCooldown({
    staffId: staff.id,
    type: "HOTEL_SETTINGS_UPDATE",
    target,
  });

  await dispatchOtp({
    type: channel,
    target,
    hotelName: staff.hotel?.name,
    otp,
    label: "Location Settings",
  });

  return { sent: true, channel, target };
};

export const sendHotelContactCurrentOtp = async (hotelId, staffId, { type }) => {
  const hotel = await prisma.hotel.findFirst({
    where: { id: hotelId, isDeleted: false },
    select: { id: true, name: true, email: true, phone: true },
  });
  if (!hotel) {
    throw new NotFoundError(MESSAGES.HOTEL.NOT_FOUND);
  }

  const currentTarget = type === "email" ? hotel.email : hotel.phone;
  if (!currentTarget) {
    return { skipCurrentVerification: true };
  }

  const otpType = type === "email" ? "HOTEL_VERIFY_CURRENT_EMAIL" : "HOTEL_VERIFY_CURRENT_PHONE";
  const { otp } = await createOtpWithCooldown({
    staffId,
    type: otpType,
    target: currentTarget,
  });

  await dispatchOtp({
    type,
    target: currentTarget,
    hotelName: hotel.name,
    otp,
    label: type === "email" ? "Current Hotel Email" : "Current Hotel Phone",
  });

  return { skipCurrentVerification: false, target: currentTarget };
};

export const verifyHotelContactCurrentOtp = async (staffId, { type, otp }) => {
  const otpType = type === "email" ? "HOTEL_VERIFY_CURRENT_EMAIL" : "HOTEL_VERIFY_CURRENT_PHONE";
  const { verificationId } = await verifyOtpAndIssueToken({
    staffId,
    type: otpType,
    otp,
    errorMessage: MESSAGES.AUTH.CONTACT_OTP_INVALID,
  });

  return { verified: true, currentVerificationId: verificationId };
};

export const sendHotelContactNewOtp = async (
  hotelId,
  staffId,
  { type, value, currentVerificationId }
) => {
  const hotel = await prisma.hotel.findFirst({
    where: { id: hotelId, isDeleted: false },
    select: { id: true, name: true, email: true, phone: true },
  });
  if (!hotel) {
    throw new NotFoundError(MESSAGES.HOTEL.NOT_FOUND);
  }

  const currentTarget = type === "email" ? hotel.email : hotel.phone;
  if (currentTarget) {
    const currentOtpType =
      type === "email" ? "HOTEL_VERIFY_CURRENT_EMAIL" : "HOTEL_VERIFY_CURRENT_PHONE";
    await assertVerifiedTokenExists({
      verificationId: currentVerificationId,
      staffId,
      type: currentOtpType,
      errorMessage: MESSAGES.AUTH.CONTACT_OTP_INVALID,
    });
  }

  const normalizedValue = type === "email" ? value.trim().toLowerCase() : value.trim();
  if (currentTarget && currentTarget.toLowerCase() === normalizedValue.toLowerCase()) {
    throw new BadRequestError(MESSAGES.AUTH.SAME_CONTACT_VALUE);
  }

  const newOtpType = type === "email" ? "HOTEL_VERIFY_NEW_EMAIL" : "HOTEL_VERIFY_NEW_PHONE";
  const { otp } = await createOtpWithCooldown({
    staffId,
    type: newOtpType,
    target: normalizedValue,
  });

  await dispatchOtp({
    type,
    target: normalizedValue,
    hotelName: hotel.name,
    otp,
    label: type === "email" ? "New Hotel Email" : "New Hotel Phone",
  });

  return { sent: true, target: normalizedValue };
};

export const verifyHotelContactNewOtp = async (staffId, { type, value, otp }) => {
  const normalizedValue = type === "email" ? value.trim().toLowerCase() : value.trim();
  const newOtpType = type === "email" ? "HOTEL_VERIFY_NEW_EMAIL" : "HOTEL_VERIFY_NEW_PHONE";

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

export const updateHotelSettings = async (hotelId, actorId, payload) => {
  const existing = await prisma.hotel.findFirst({
    where: { id: hotelId, isDeleted: false },
  });

  if (!existing) {
    throw new NotFoundError(MESSAGES.HOTEL.NOT_FOUND);
  }

  const nextAddress = payload.address ? payload.address.trim() : null;
  const nextLandmark = payload.landmark ? payload.landmark.trim() : null;
  const nextCity = payload.city.trim();
  const nextState = payload.state.trim();
  const nextCountry = payload.country ? payload.country.trim() : "India";
  const nextPincode = payload.pincode.trim();
  const nextLat = payload.latitude ?? null;
  const nextLng = payload.longitude ?? null;

  const existingLat =
    existing.latitude !== null && existing.latitude !== undefined ? Number(existing.latitude) : null;
  const existingLng =
    existing.longitude !== null && existing.longitude !== undefined ? Number(existing.longitude) : null;

  const locationChanged =
    nextAddress !== (existing.address || null) ||
    nextLandmark !== (existing.landmark || null) ||
    nextCity !== existing.city ||
    nextState !== existing.state ||
    nextCountry !== existing.country ||
    nextPincode !== existing.pincode ||
    nextLat !== existingLat ||
    nextLng !== existingLng;

  if (locationChanged) {
    if (!payload.otp) {
      throw new BadRequestError("OTP verification is required to update hotel location");
    }
    await verifyAndConsumeOtp({
      staffId: actorId,
      type: "HOTEL_SETTINGS_UPDATE",
      otp: payload.otp,
      errorMessage: MESSAGES.AUTH.CONTACT_OTP_INVALID,
    });
  }

  let verifiedEmail = existing.email;
  if (payload.emailVerificationId && payload.newEmail) {
    const normalizedEmail = payload.newEmail.trim().toLowerCase();
    await consumeVerifiedToken({
      verificationId: payload.emailVerificationId,
      staffId: actorId,
      type: "HOTEL_VERIFY_NEW_EMAIL",
      expectedTarget: normalizedEmail,
      errorMessage: MESSAGES.AUTH.CONTACT_OTP_INVALID,
    });
    verifiedEmail = normalizedEmail;
  }

  let verifiedPhone = existing.phone;
  if (payload.phoneVerificationId && payload.newPhone) {
    const normalizedPhone = payload.newPhone.trim();
    await consumeVerifiedToken({
      verificationId: payload.phoneVerificationId,
      staffId: actorId,
      type: "HOTEL_VERIFY_NEW_PHONE",
      expectedTarget: normalizedPhone,
      errorMessage: MESSAGES.AUTH.CONTACT_OTP_INVALID,
    });
    verifiedPhone = normalizedPhone;
  }

  // Slug is intentionally immutable and cannot be changed here
  const updated = await prisma.hotel.update({
    where: { id: hotelId },
    data: {
      name: payload.name.trim(),
      phone: verifiedPhone,
      email: verifiedEmail,
      address: nextAddress,
      landmark: nextLandmark,
      city: nextCity,
      state: nextState,
      country: nextCountry,
      pincode: nextPincode,
      latitude: nextLat,
      longitude: nextLng,
      updatedBy: actorId,
    },
  });

  return formatHotelSettings(updated);
};

export const updateHotelLogo = async (hotelId, actorId, file) => {
  if (!file?.buffer) {
    throw new BadRequestError("Please select a logo image to upload");
  }

  const existing = await prisma.hotel.findFirst({
    where: { id: hotelId, isDeleted: false },
    select: { id: true, logoUrl: true },
  });
  if (!existing) {
    throw new NotFoundError(MESSAGES.HOTEL.NOT_FOUND);
  }

  const uploaded = await uploadImageBuffer(file.buffer, {
    folder: STORAGE_FOLDERS.HOTELS,
  });

  if (existing.logoUrl) {
    await deleteCloudinaryImage(existing.logoUrl);
  }

  const updated = await prisma.hotel.update({
    where: { id: hotelId },
    data: { logoUrl: uploaded.url, updatedBy: actorId },
  });

  return formatHotelSettings(updated);
};
