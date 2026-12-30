import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").max(100),
  password: z.string().min(6, "Password must be at least 6 characters").max(250),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email is required").max(100),
  password: z.string().min(6, "Password must be at least 6 characters").max(250),
});
