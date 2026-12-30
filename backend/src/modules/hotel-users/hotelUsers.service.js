import prisma from "../../config/prisma.js";
import { getPagination, buildPaginationMeta } from "../../common/utils/pagination.util.js";
import { decryptFrontendPassword, hashPassword } from "../../common/utils/crypto.util.js";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "../../common/utils/CustomError.js";
import { MESSAGES } from "../../common/constants/messages.js";
import { deleteCloudinaryImage, uploadImageBuffer } from "../../common/utils/cloudinary.util.js";
import { STORAGE_FOLDERS } from "../../config/storage.js";

const formatStaffRow = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone || "-",
  avatarUrl: u.avatarUrl || null,
  roleId: u.roleId,
  roleName: u.role?.roleName || "-",
  roleCode: u.role?.roleCode || null,
  employeeCode: u.employeeCode || "-",
  department: u.department || "-",
  designation: u.designation || "-",
  shift: u.shift || "-",
  baseSalary: u.baseSalary ? Number(u.baseSalary) : null,
  status: u.isActive ? "Active" : "Inactive",
  isActive: u.isActive,
  isLoginBlocked: Boolean(u.isLoginBlocked),
  failedLoginAttempts: u.failedLoginAttempts || 0,
  createdAt: u.createdAt,
});

export const listStaff = async (hotelId, query = {}) => {
  const { pageNo, pageSize, skip, take } = getPagination(query, 10, 50);
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const roleId = typeof query.roleId === "string" ? query.roleId.trim() : "";

  const where = { hotelId, isDeleted: false };
  if (roleId) where.roleId = roleId;

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { employeeCode: { contains: search, mode: "insensitive" } },
      { department: { contains: search, mode: "insensitive" } },
    ];
  }

  const [totalItems, items] = await Promise.all([
    prisma.hotelStaff.count({ where }),
    prisma.hotelStaff.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        role: { select: { id: true, roleName: true, roleCode: true } },
      },
    }),
  ]);

  return {
    items: items.map(formatStaffRow),
    pagination: buildPaginationMeta(totalItems, pageNo, pageSize),
  };
};

export const generateNextEmployeeCode = async (db, hotelId) => {
  const staffCodes = await db.hotelStaff.findMany({
    where: { hotelId, employeeCode: { not: null } },
    select: { employeeCode: true },
  });

  let maxNumber = 0;
  for (const row of staffCodes) {
    const match = /^EMP-(\d+)$/i.exec(row.employeeCode || "");
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNumber) maxNumber = num;
    }
  }

  return `EMP-${String(maxNumber + 1).padStart(3, "0")}`;
};

export const createStaff = async (hotelId, actorId, payload, actorRoleCode = "") => {
  const normalizedEmail = payload.email.trim().toLowerCase();

  const existing = await prisma.hotelStaff.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new ConflictError(MESSAGES.AUTH.EMAIL_EXISTS);
  }

  const role = await prisma.role.findFirst({ where: { id: payload.roleId, isDeleted: false } });
  if (!role) {
    throw new NotFoundError(MESSAGES.ROLE.NOT_FOUND);
  }

  if (role.roleCode === "hotel_admin" && actorRoleCode !== "hotel_admin") {
    throw new ForbiddenError("Only Hotel Admin can assign the Hotel Admin role");
  }

  const plainPassword = decryptFrontendPassword(payload.password);
  const passwordHash = await hashPassword(plainPassword);
  const manualCode = payload.employeeCode ? payload.employeeCode.trim().toUpperCase() : "";

  if (manualCode) {
    const duplicateCode = await prisma.hotelStaff.findFirst({
      where: { hotelId, employeeCode: manualCode },
      select: { id: true },
    });
    if (duplicateCode) {
      throw new ConflictError(MESSAGES.USER.EMPLOYEE_CODE_EXISTS);
    }
  }

  let created = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const employeeCode = manualCode || (await generateNextEmployeeCode(prisma, hotelId));
    try {
      created = await prisma.hotelStaff.create({
        data: {
          name: payload.name,
          email: normalizedEmail,
          phone: payload.phone || null,
          passwordHash,
          hotelId,
          roleId: payload.roleId,
          employeeCode,
          department: payload.department || null,
          designation: payload.designation || null,
          shift: payload.shift || null,
          baseSalary: payload.baseSalary ?? null,
          isActive: payload.isActive ?? true,
          createdBy: actorId,
        },
        include: { role: { select: { id: true, roleName: true, roleCode: true } } },
      });
      break;
    } catch (err) {
      if (err?.code === "P2002" && !manualCode && attempt < 2) {
        continue;
      }
      throw err;
    }
  }

  return formatStaffRow(created);
};

export const updateStaff = async (hotelId, staffId, actorId, payload, actorRoleCode = "") => {
  const existing = await prisma.hotelStaff.findFirst({
    where: { id: staffId, hotelId, isDeleted: false },
    include: { role: { select: { roleCode: true } } },
  });
  if (!existing) {
    throw new NotFoundError(MESSAGES.USER.NOT_FOUND);
  }

  const isHotelAdmin = existing.role?.roleCode === "hotel_admin";
  if (isHotelAdmin && actorRoleCode !== "hotel_admin") {
    throw new ForbiddenError("Only Hotel Admin can modify a Hotel Admin account");
  }

  if (payload.roleId && payload.roleId !== existing.roleId) {
    const targetRole = await prisma.role.findFirst({
      where: { id: payload.roleId, isDeleted: false },
      select: { id: true, roleCode: true },
    });
    if (!targetRole) {
      throw new NotFoundError(MESSAGES.ROLE.NOT_FOUND);
    }
    if (targetRole.roleCode === "hotel_admin" && actorRoleCode !== "hotel_admin") {
      throw new ForbiddenError("Only Hotel Admin can assign the Hotel Admin role");
    }
  }

  const updated = await prisma.hotelStaff.update({
    where: { id: staffId },
    data: {
      ...(payload.name !== undefined && { name: payload.name }),
      ...(payload.phone !== undefined && { phone: payload.phone || null }),
      ...(payload.roleId !== undefined && { roleId: payload.roleId }),
      ...(payload.department !== undefined && { department: payload.department || null }),
      ...(payload.designation !== undefined && { designation: payload.designation || null }),
      ...(payload.shift !== undefined && { shift: payload.shift || null }),
      ...(payload.baseSalary !== undefined && { baseSalary: payload.baseSalary }),
      ...(payload.isActive !== undefined && !isHotelAdmin && { isActive: payload.isActive }),
      updatedBy: actorId,
    },
    include: { role: { select: { id: true, roleName: true, roleCode: true } } },
  });

  return formatStaffRow(updated);
};

export const deleteStaff = async (hotelId, staffId, actorId) => {
  if (staffId === actorId) {
    throw new BadRequestError(MESSAGES.USER.CANNOT_DELETE_SELF);
  }

  const existing = await prisma.hotelStaff.findFirst({
    where: { id: staffId, hotelId, isDeleted: false },
  });
  if (!existing) {
    throw new NotFoundError(MESSAGES.USER.NOT_FOUND);
  }

  await prisma.hotelStaff.update({
    where: { id: staffId },
    data: {
      isDeleted: true,
      isActive: false,
      deletedAt: new Date(),
      deletedBy: actorId,
    },
  });

  return { id: staffId };
};

export const updateStaffAvatar = async (hotelId, staffId, actorId, file, actorRoleCode = "") => {
  if (!file?.buffer) {
    throw new BadRequestError("Please select an image file to upload");
  }

  const existing = await prisma.hotelStaff.findFirst({
    where: { id: staffId, hotelId, isDeleted: false },
    include: { role: { select: { roleCode: true } } },
  });
  if (!existing) {
    throw new NotFoundError(MESSAGES.USER.NOT_FOUND);
  }

  if (existing.role?.roleCode === "hotel_admin" && actorRoleCode !== "hotel_admin") {
    throw new ForbiddenError("Only Hotel Admin can modify a Hotel Admin account");
  }

  const uploaded = await uploadImageBuffer(file.buffer, {
    folder: STORAGE_FOLDERS.AVATARS,
  });

  if (existing.avatarUrl) {
    await deleteCloudinaryImage(existing.avatarUrl);
  }

  const updated = await prisma.hotelStaff.update({
    where: { id: staffId },
    data: { avatarUrl: uploaded.url, updatedBy: actorId },
    include: { role: { select: { id: true, roleName: true, roleCode: true } } },
  });

  return formatStaffRow(updated);
};

export const unblockStaff = async (hotelId, staffId, actorId) => {
  const existing = await prisma.hotelStaff.findFirst({
    where: { id: staffId, hotelId, isDeleted: false },
    select: { id: true },
  });
  if (!existing) {
    throw new NotFoundError(MESSAGES.USER.NOT_FOUND);
  }

  const updated = await prisma.hotelStaff.update({
    where: { id: staffId },
    data: {
      failedLoginAttempts: 0,
      isLoginBlocked: false,
      loginBlockedAt: null,
      updatedBy: actorId,
    },
    include: { role: { select: { id: true, roleName: true, roleCode: true } } },
  });

  return formatStaffRow(updated);
};
