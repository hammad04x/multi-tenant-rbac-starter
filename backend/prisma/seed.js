import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";

const MODULES = [
  { moduleKey: "dashboard", name: "Dashboard" },
  { moduleKey: "rooms", name: "Rooms & Suites" },
  { moduleKey: "bookings", name: "Bookings" },
  { moduleKey: "billing", name: "Billing & Invoices" },
  { moduleKey: "users", name: "Staff & Users" },
  { moduleKey: "roles", name: "Roles & Permissions" },
  { moduleKey: "hr", name: "HR Management" },
  { moduleKey: "reports", name: "Reports" },
  { moduleKey: "settings", name: "Settings" },
];

const ROLES = [
  { roleName: "Hotel Admin", roleCode: "hotel_admin", description: "Full property access" },
  { roleName: "Manager", roleCode: "manager", description: "Operations, staff, and reports" },
  { roleName: "Cashier", roleCode: "cashier", description: "Billing, invoices, and booking view" },
  { roleName: "Receptionist", roleCode: "receptionist", description: "Bookings and room check-in/out" },
  { roleName: "HR Manager", roleCode: "hr_manager", description: "Staff, roles, and HR management" },
];

const DEFAULT_ROLE_PERMISSIONS = {
  hotel_admin: MODULES.map((m) => ({
    moduleKey: m.moduleKey,
    canRead: true,
    canCreate: true,
    canUpdate: true,
    canDelete: true,
  })),
  manager: [
    { moduleKey: "dashboard", canRead: true, canCreate: false, canUpdate: false, canDelete: false },
    { moduleKey: "rooms", canRead: true, canCreate: true, canUpdate: true, canDelete: false },
    { moduleKey: "bookings", canRead: true, canCreate: true, canUpdate: true, canDelete: false },
    { moduleKey: "billing", canRead: true, canCreate: true, canUpdate: true, canDelete: false },
    { moduleKey: "users", canRead: true, canCreate: true, canUpdate: true, canDelete: false },
    { moduleKey: "roles", canRead: true, canCreate: false, canUpdate: false, canDelete: false },
    { moduleKey: "hr", canRead: true, canCreate: true, canUpdate: true, canDelete: false },
    { moduleKey: "reports", canRead: true, canCreate: false, canUpdate: false, canDelete: false },
  ],
  cashier: [
    { moduleKey: "dashboard", canRead: true, canCreate: false, canUpdate: false, canDelete: false },
    { moduleKey: "bookings", canRead: true, canCreate: false, canUpdate: false, canDelete: false },
    { moduleKey: "billing", canRead: true, canCreate: true, canUpdate: true, canDelete: false },
  ],
  receptionist: [
    { moduleKey: "dashboard", canRead: true, canCreate: false, canUpdate: false, canDelete: false },
    { moduleKey: "rooms", canRead: true, canCreate: false, canUpdate: true, canDelete: false },
    { moduleKey: "bookings", canRead: true, canCreate: true, canUpdate: true, canDelete: false },
  ],
  hr_manager: [
    { moduleKey: "dashboard", canRead: true, canCreate: false, canUpdate: false, canDelete: false },
    { moduleKey: "users", canRead: true, canCreate: true, canUpdate: true, canDelete: true },
    { moduleKey: "roles", canRead: true, canCreate: true, canUpdate: true, canDelete: false },
    { moduleKey: "hr", canRead: true, canCreate: true, canUpdate: true, canDelete: true },
  ],
};

async function main() {
  const passwordHash = await bcrypt.hash("Admin@123", 10);

  // 1. Seed Super Admin
  await prisma.admin.upsert({
    where: { email: "admin@gmail.com" },
    update: { passwordHash, isActive: true, isDeleted: false },
    create: {
      name: "Super Admin",
      email: "admin@gmail.com",
      passwordHash,
      createdBy: "system_seed",
    },
  });

  // 2. Seed Global Modules
  for (const mod of MODULES) {
    await prisma.module.upsert({
      where: { moduleKey: mod.moduleKey },
      update: { name: mod.name },
      create: { ...mod, createdBy: "system_seed" },
    });
  }

  // 3. Seed Global Roles + Global Default Permissions (hotelId: null)
  for (const role of ROLES) {
    const savedRole = await prisma.role.upsert({
      where: { roleCode: role.roleCode },
      update: { roleName: role.roleName, description: role.description },
      create: { ...role, isSystem: true, createdBy: "system_seed" },
    });

    const perms = DEFAULT_ROLE_PERMISSIONS[role.roleCode] || [];
    for (const p of perms) {
      const existing = await prisma.rolePermission.findFirst({
        where: { hotelId: null, roleId: savedRole.id, moduleKey: p.moduleKey },
      });
      if (!existing) {
        await prisma.rolePermission.create({
          data: {
            hotelId: null,
            roleId: savedRole.id,
            moduleKey: p.moduleKey,
            canRead: p.canRead,
            canCreate: p.canCreate,
            canUpdate: p.canUpdate,
            canDelete: p.canDelete,
            createdBy: "system_seed",
          },
        });
      }
    }
  }

  console.log("Database seeded successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
