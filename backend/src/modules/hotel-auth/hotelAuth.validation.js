import { z } from "zod";

const indianPhoneRegex = /^[6-9]\d{9}$/;

const indianPhoneSchema = z
  .string()
  .trim()
  .regex(indianPhoneRegex, "Enter a valid 10-digit Indian mobile number (starts with 6-9)")
  .optional()
  .or(z.literal(""))
  .nullable();

const emailOrPhoneSchema = z
  .string()
  .trim()
  .min(3, "Email or 10-digit mobile number is required")
  .max(100)
  .refine(
    (val) =>
      indianPhoneRegex.test(val) || z.string().email().safeParse(val).success,
    "Enter a valid email or 10-digit mobile number"
  );

export const hotelLoginSchema = z
  .object({
    identifier: emailOrPhoneSchema.optional(),
    email: emailOrPhoneSchema.optional(),
    password: z.string().min(6, "Password must be at least 6 characters").max(250),
  })
  .refine((data) => Boolean(data.identifier || data.email), {
    message: "Email or mobile number is required",
    path: ["identifier"],
  });

export const forgotPasswordSchema = z.object({
  identifier: emailOrPhoneSchema,
});

export const verifyResetOtpSchema = z.object({
  identifier: emailOrPhoneSchema,
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit OTP"),
});

export const resetPasswordSchema = z.object({
  identifier: emailOrPhoneSchema,
  verificationId: z.string().uuid("OTP verification is required"),
  newPassword: z.string().min(6, "Password must be at least 6 characters").max(250),
});

const contactTypeSchema = z.enum(["email", "phone"]);

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(100),
  department: z.string().trim().max(80).optional().nullable(),
  designation: z.string().trim().max(80).optional().nullable(),
  shift: z.string().trim().max(40).optional().nullable(),
  emailVerificationId: z.string().uuid().optional().nullable(),
  newEmail: z.string().trim().email("Enter a valid email address").optional().nullable(),
  phoneVerificationId: z.string().uuid().optional().nullable(),
  newPhone: indianPhoneSchema,
});

export const sendPasswordChangeOtpSchema = z.object({
  channel: contactTypeSchema,
});

export const verifyPasswordChangeOtpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit OTP"),
});

export const changePasswordSchema = z
  .object({
    mode: z.enum(["old_password", "otp"]),
    currentPassword: z.string().min(6).max(250).optional(),
    otpVerificationId: z.string().uuid().optional(),
    newPassword: z.string().min(6, "New password must be at least 6 characters").max(250),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "old_password" && !data.currentPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Current password is required",
        path: ["currentPassword"],
      });
    }
    if (data.mode === "otp" && !data.otpVerificationId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "OTP verification is required",
        path: ["otpVerificationId"],
      });
    }
  });

export const sendCurrentContactOtpSchema = z.object({
  type: contactTypeSchema,
});

export const verifyCurrentContactOtpSchema = z.object({
  type: contactTypeSchema,
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit OTP"),
});

export const sendNewContactOtpSchema = z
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
    if (data.type === "phone" && !indianPhoneRegex.test(data.value)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter a valid 10-digit Indian mobile number (starts with 6-9)",
        path: ["value"],
      });
    }
  });

export const verifyNewContactOtpSchema = z.object({
  type: contactTypeSchema,
  value: z.string().trim().min(3).max(100),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit OTP"),
});

export const hotelSignupSchema = z.object({
  // Step 1: Hotel Basic Info & Location
  hotelName: z.string().trim().min(2, "Hotel name is required").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .min(2, "Slug must be at least 2 characters")
    .max(120)
    .optional(),
  hotelPhone: indianPhoneSchema,
  hotelEmail: z.string().trim().email("Valid hotel email is required").optional().or(z.literal("")),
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

  // Step 2: Primary Hotel Admin User
  name: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email is required").max(100),
  phone: indianPhoneSchema,
  password: z.string().min(6, "Password must be at least 6 characters").max(250),
});
