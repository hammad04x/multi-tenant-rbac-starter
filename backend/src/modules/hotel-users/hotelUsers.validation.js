import { z } from "zod";

const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number (starts with 6-9)")
  .optional()
  .or(z.literal(""))
  .nullable();

export const createStaffSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required").max(100),
  phone: indianPhoneSchema,
  password: z.string().min(6, "Password must be at least 6 characters").max(250),
  roleId: z.string().uuid("Valid role is required"),
  employeeCode: z.string().trim().max(30).optional().nullable(),
  department: z.string().trim().max(80).optional().nullable(),
  designation: z.string().trim().max(80).optional().nullable(),
  shift: z.string().trim().max(40).optional().nullable(),
  baseSalary: z.coerce.number().min(0).optional().nullable(),
  isActive: z.boolean().optional(),
});

export const updateStaffSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: indianPhoneSchema,
  roleId: z.string().uuid().optional(),
  employeeCode: z.string().trim().max(30).optional().nullable(),
  department: z.string().trim().max(80).optional().nullable(),
  designation: z.string().trim().max(80).optional().nullable(),
  shift: z.string().trim().max(40).optional().nullable(),
  baseSalary: z.coerce.number().min(0).optional().nullable(),
  isActive: z.boolean().optional(),
});
