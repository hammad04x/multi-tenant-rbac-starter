import slugify from "slugify";
import prisma from "../../config/prisma.js";
import { ConflictError, NotFoundError } from "../../common/utils/CustomError.js";
import { MESSAGES } from "../../common/constants/messages.js";
import { getEffectiveRolePermissions } from "../../common/utils/permission.util.js";

/**
 * Enforces Read dependency:
 * - If Create, Update, or Delete is true -> Read is automatically true.
 * - If Read is false -> Create, Update, and Delete are all false.
 */
const normalizePermissionItem = (item) => {
  const canCreate = Boolean(item.canCreate);
  const canUpdate = Boolean(item.canUpdate);
  const canDelete = Boolean(item.canDelete);
  const canRead = Boolean(item.canRead) || canCreate || canUpdate || canDelete;

  return {
    moduleKey: item.moduleKey,
    canRead,
    canCreate: canRead ? canCreate : false,
    canUpdate: canRead ? canUpdate : false,
    canDelete: canRead ? canDelete : false,
  };
};

export const listRolesWithPermissions = async (hotelId, query = {}) => {
  const search = typeof query.search === "string" ? query.search.trim() : "";

  const where = { isDeleted: false };
  if (search) {
    where.OR = [
      { roleName: { contains: search, mode: "insensitive" } },
      { roleCode: { contains: search, mode: "insensitive" } },
    ];
  }

  const roles = await prisma.role.findMany({
    where,
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      roleName: true,
      roleCode: true,
      description: true,
      isSystem: true,
      _count: {
        select: {
          staff: { where: { hotelId, isDeleted: false } },
        },
      },
    },
  });

  return Promise.all(
    roles.map(async (role) => {
      const permissions = await getEffectiveRolePermissions(hotelId, role.id);
      return {
        id: role.id,
        roleName: role.roleName,
        roleCode: role.roleCode,
        description: role.description || "-",
        isSystem: role.isSystem,
        staffCount: role._count.staff,
        permissions,
      };
    })
  );
};

export const getRoleById = async (hotelId, roleId) => {
  const role = await prisma.role.findFirst({
    where: { id: roleId, isDeleted: false },
    select: {
      id: true,
      roleName: true,
      roleCode: true,
      description: true,
      isSystem: true,
    },
  });

  if (!role) {
    throw new NotFoundError(MESSAGES.ROLE.NOT_FOUND);
  }

  const permissions = await getEffectiveRolePermissions(hotelId, role.id);
  return { ...role, permissions };
};

export const listModules = async () => {
  return prisma.module.findMany({
    where: { isDeleted: false },
    orderBy: { name: "asc" },
    select: { id: true, moduleKey: true, name: true },
  });
};

export const createRole = async (hotelId, actorId, payload) => {
  const roleCode = slugify(payload.roleName, { lower: true, strict: true, replacement: "_" });

  const existing = await prisma.role.findFirst({
    where: {
      OR: [{ roleName: payload.roleName }, { roleCode }],
    },
  });

  if (existing) {
    throw new ConflictError(MESSAGES.ROLE.EXISTS);
  }

  const created = await prisma.$transaction(async (tx) => {
    const role = await tx.role.create({
      data: {
        roleName: payload.roleName,
        roleCode,
        description: payload.description || null,
        isSystem: false,
        createdBy: actorId,
      },
      select: {
        id: true,
        roleName: true,
        roleCode: true,
        description: true,
        isSystem: true,
      },
    });

    if (Array.isArray(payload.permissions) && payload.permissions.length > 0) {
      for (const rawItem of payload.permissions) {
        const item = normalizePermissionItem(rawItem);
        await tx.rolePermission.create({
          data: {
            hotelId,
            roleId: role.id,
            moduleKey: item.moduleKey,
            canRead: item.canRead,
            canCreate: item.canCreate,
            canUpdate: item.canUpdate,
            canDelete: item.canDelete,
            createdBy: actorId,
          },
        });
      }
    }

    return role;
  });

  const permissions = await getEffectiveRolePermissions(hotelId, created.id);
  return { ...created, permissions };
};

export const updateRolePermissions = async (hotelId, roleId, actorId, permissions) => {
  const role = await prisma.role.findFirst({
    where: { id: roleId, isDeleted: false },
    select: { id: true, roleName: true, roleCode: true },
  });

  if (!role) {
    throw new NotFoundError(MESSAGES.ROLE.NOT_FOUND);
  }

  await prisma.$transaction(async (tx) => {
    for (const rawItem of permissions) {
      const item = normalizePermissionItem(rawItem);
      const existing = await tx.rolePermission.findFirst({
        where: { hotelId, roleId, moduleKey: item.moduleKey },
      });

      if (existing) {
        await tx.rolePermission.update({
          where: { id: existing.id },
          data: {
            canRead: item.canRead,
            canCreate: item.canCreate,
            canUpdate: item.canUpdate,
            canDelete: item.canDelete,
            isDeleted: false,
            updatedBy: actorId,
          },
        });
      } else {
        await tx.rolePermission.create({
          data: {
            hotelId,
            roleId,
            moduleKey: item.moduleKey,
            canRead: item.canRead,
            canCreate: item.canCreate,
            canUpdate: item.canUpdate,
            canDelete: item.canDelete,
            createdBy: actorId,
          },
        });
      }
    }
  });

  const effective = await getEffectiveRolePermissions(hotelId, roleId);
  return {
    id: role.id,
    roleName: role.roleName,
    roleCode: role.roleCode,
    permissions: effective,
  };
};
