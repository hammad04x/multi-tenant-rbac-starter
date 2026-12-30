import { z } from "zod";

const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number (starts with 6-9)")
  .optional()
  .or(z.literal(""))
  .nullable();

export const updateHotelSettingsSchema = z.object({
  name: z.string().trim().min(2, "Hotel name is required").max(120),
  phone: indianPhoneSchema,
  email: z.string().trim().email("Valid hotel email is required").optional().or(z.literal("")).nullable(),
  address: z.string().trim().max(300).optional().nullable(),
  landmark: z.string().trim().max(150).optional().nullable(),
  city: z.string().trim().min(2, "City is required").max(100),
  state: z.string().trim().min(2, "State is required").max(100),
  country: z.string().trim().min(2).max(100).default("India"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit Indian pincode"),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  emailVerificationId: z.string().uuid().optional().nullable(),
  newEmail: z.string().trim().email("Valid hotel email is required").optional().nullable(),
  phoneVerificationId: z.string().uuid().optional().nullable(),
  newPhone: indianPhoneSchema,
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit OTP")
    .optional()
    .nullable(),
});

export const sendHotelSettingsOtpSchema = z.object({
  channel: z.enum(["email", "phone"]),
});

const contactTypeSchema = z.enum(["email", "phone"]);

export const sendHotelContactCurrentOtpSchema = z.object({
  type: contactTypeSchema,
});

export const verifyHotelContactCurrentOtpSchema = z.object({
  type: contactTypeSchema,
  otp: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit OTP"),
});

export const sendHotelContactNewOtpSchema = z
  .object({
    type: contactTypeSchema,
    value: z.string().trim().min(3, "New value is required").max(100),
    currentVerificationId: z.string().uuid().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "email" && !z.string().email().safeParse(data.value).success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter a valid email address",
        path: ["value"],
      });
    }
    if (data.type === "phone" && !/^[6-9]\d{9}$/.test(data.value)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter a valid 10-digit Indian mobile number (starts with 6-9)",
        path: ["value"],
      });
    }
  });

export const verifyHotelContactNewOtpSchema = z.object({
  type: contactTypeSchema,
  value: z.string().trim().min(3).max(100),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit OTP"),
});
