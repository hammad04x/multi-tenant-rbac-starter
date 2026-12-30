import prisma from "../../config/prisma.js";
import { getPagination, buildPaginationMeta } from "../../common/utils/pagination.util.js";
import { NotFoundError } from "../../common/utils/CustomError.js";
import { MESSAGES } from "../../common/constants/messages.js";

export const getHotelKpis = async () => {
  const [totalHotels, activeHotels, inactiveHotels, totalStaff] = await Promise.all([
    prisma.hotel.count({ where: { isDeleted: false } }),
    prisma.hotel.count({ where: { isDeleted: false, isActive: true } }),
    prisma.hotel.count({ where: { isDeleted: false, isActive: false } }),
    prisma.hotelStaff.count({ where: { isDeleted: false } }),
  ]);

  return {
    totalHotels,
    activeHotels,
    inactiveHotels,
    totalStaff,
  };
};

export const getHotelsList = async (query = {}) => {
  const { pageNo, pageSize, skip, take } = getPagination(query, 10, 50);
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const status = typeof query.status === "string" ? query.status.trim().toLowerCase() : "";

  const where = { isDeleted: false };

  if (status === "active") where.isActive = true;
  else if (status === "inactive") where.isActive = false;

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { city: { contains: search, mode: "insensitive" } },
      { state: { contains: search, mode: "insensitive" } },
      { pincode: { contains: search, mode: "insensitive" } },
    ];
  }

  const [totalItems, items] = await Promise.all([
    prisma.hotel.count({ where }),
    prisma.hotel.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        phone: true,
        email: true,
        logoUrl: true,
        address: true,
        city: true,
        state: true,
        country: true,
        pincode: true,
        latitude: true,
        longitude: true,
        isActive: true,
        createdAt: true,
        _count: { select: { staff: { where: { isDeleted: false } } } },
      },
    }),
  ]);

  const formatted = items.map((h) => ({
    id: h.id,
    name: h.name,
    slug: h.slug,
    phone: h.phone || "-",
    email: h.email || "-",
    logoUrl: h.logoUrl || null,
    address: h.address || "-",
    city: h.city,
    state: h.state,
    country: h.country,
    pincode: h.pincode,
    latitude: h.latitude ? Number(h.latitude) : null,
    longitude: h.longitude ? Number(h.longitude) : null,
    staffCount: h._count.staff,
    status: h.isActive ? "Active" : "Inactive",
    createdAt: h.createdAt,
  }));

  return {
    items: formatted,
    pagination: buildPaginationMeta(totalItems, pageNo, pageSize),
  };
};

export const toggleHotelStatus = async (id, adminId) => {
  const existing = await prisma.hotel.findFirst({
    where: { id, isDeleted: false },
    select: { id: true, isActive: true },
  });

  if (!existing) {
    throw new NotFoundError(MESSAGES.HOTEL.NOT_FOUND);
  }

  const updated = await prisma.hotel.update({
    where: { id },
    data: {
      isActive: !existing.isActive,
      updatedBy: adminId || null,
    },
    select: { id: true, name: true, isActive: true },
  });

  return {
    id: updated.id,
    name: updated.name,
    status: updated.isActive ? "Active" : "Inactive",
  };
};

export const getHotelById = async (id) => {
  const h = await prisma.hotel.findFirst({
    where: { id, isDeleted: false },
    select: {
      id: true,
      name: true,
      slug: true,
      phone: true,
      email: true,
      logoUrl: true,
      address: true,
      landmark: true,
      city: true,
      state: true,
      country: true,
      pincode: true,
      latitude: true,
      longitude: true,
      isActive: true,
      createdAt: true,
      _count: { select: { staff: { where: { isDeleted: false } } } },
    },
  });

  if (!h) {
    throw new NotFoundError(MESSAGES.HOTEL.NOT_FOUND);
  }

  return {
    id: h.id,
    name: h.name,
    slug: h.slug,
    phone: h.phone || "-",
    email: h.email || "-",
    logoUrl: h.logoUrl || null,
    address: h.address || "-",
    landmark: h.landmark || "-",
    city: h.city,
    state: h.state,
    country: h.country,
    pincode: h.pincode,
    latitude: h.latitude ? Number(h.latitude) : null,
    longitude: h.longitude ? Number(h.longitude) : null,
    staffCount: h._count.staff,
    status: h.isActive ? "Active" : "Inactive",
    isActive: h.isActive,
    createdAt: h.createdAt,
  };
};

export const getHotelStaff = async (hotelId, query = {}) => {
  const { pageNo, pageSize, skip, take } = getPagination(query, 10, 50);
  const search = typeof query.search === "string" ? query.search.trim() : "";

  const where = { hotelId, isDeleted: false };
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { employeeCode: { contains: search, mode: "insensitive" } },
      { department: { contains: search, mode: "insensitive" } },
      { designation: { contains: search, mode: "insensitive" } },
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

  if (totalItems === 0 && !search) {
    const hotel = await prisma.hotel.findFirst({
      where: { id: hotelId, isDeleted: false },
      select: { id: true },
    });
    if (!hotel) {
      throw new NotFoundError(MESSAGES.HOTEL.NOT_FOUND);
    }
  }

  return {
    items: items.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone || "-",
      avatarUrl: u.avatarUrl || null,
      employeeCode: u.employeeCode || "-",
      roleName: u.role?.roleName || "-",
      roleCode: u.role?.roleCode || null,
      department: u.department || "-",
      designation: u.designation || "-",
      shift: u.shift || "-",
      baseSalary: u.baseSalary ? Number(u.baseSalary) : null,
      status: u.isActive ? "Active" : "Inactive",
      isLoginBlocked: Boolean(u.isLoginBlocked),
      createdAt: u.createdAt,
    })),
    pagination: buildPaginationMeta(totalItems, pageNo, pageSize),
  };
};

export const unblockHotelStaff = async (hotelId, staffId, adminId) => {
  const existing = await prisma.hotelStaff.findFirst({
    where: { id: staffId, hotelId, isDeleted: false },
    select: { id: true },
  });
  if (!existing) {
    throw new NotFoundError(MESSAGES.USER.NOT_FOUND);
  }

  await prisma.hotelStaff.update({
    where: { id: staffId },
    data: {
      failedLoginAttempts: 0,
      isLoginBlocked: false,
      loginBlockedAt: null,
      updatedBy: adminId || null,
    },
  });

  return { id: staffId, isLoginBlocked: false };
};
