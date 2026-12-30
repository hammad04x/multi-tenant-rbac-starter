import { z } from "zod";

const permissionItemSchema = z.object({
  moduleKey: z.string().min(1),
  canRead: z.boolean().default(false),
  canCreate: z.boolean().default(false),
  canUpdate: z.boolean().default(false),
  canDelete: z.boolean().default(false),
});

export const updateRolePermissionsSchema = z.object({
  permissions: z.array(permissionItemSchema).min(1, "At least one module permission is required"),
});

export const createRoleSchema = z.object({
  roleName: z.string().trim().min(2, "Role name is required").max(60),
  description: z.string().trim().max(200).optional().nullable(),
  permissions: z.array(permissionItemSchema).optional(),
});
