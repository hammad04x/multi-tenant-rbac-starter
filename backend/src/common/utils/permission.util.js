import prisma from "../../config/prisma.js";

/**
 * Resolves effective module permissions for a given (hotelId, roleId).
 * Hotel-specific overrides take precedence over global defaults (hotelId = null).
 */
export const getEffectiveRolePermissions = async (hotelId, roleId) => {
  const [modules, rows] = await Promise.all([
    prisma.module.findMany({
      where: { isDeleted: false },
      orderBy: { name: "asc" },
      select: { moduleKey: true, name: true },
    }),
    prisma.rolePermission.findMany({
      where: {
        roleId,
        isDeleted: false,
        OR: [{ hotelId: null }, { hotelId }],
      },
      select: {
        hotelId: true,
        moduleKey: true,
        canRead: true,
        canCreate: true,
        canUpdate: true,
        canDelete: true,
      },
    }),
  ]);

  const defaultMap = new Map();
  const overrideMap = new Map();

  for (const row of rows) {
    if (row.hotelId === null) defaultMap.set(row.moduleKey, row);
    else overrideMap.set(row.moduleKey, row);
  }

  return modules.map((mod) => {
    const effective = overrideMap.get(mod.moduleKey) || defaultMap.get(mod.moduleKey);
    return {
      moduleKey: mod.moduleKey,
      moduleName: mod.name,
      canRead: Boolean(effective?.canRead),
      canCreate: Boolean(effective?.canCreate),
      canUpdate: Boolean(effective?.canUpdate),
      canDelete: Boolean(effective?.canDelete),
    };
  });
};
