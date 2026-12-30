# Reusable Multi-Tenant RBAC, Auth & Admin Starter

A production-ready, **reusable multi-tenant RBAC (Role-Based Access Control), authentication, and admin panel starter** built with **Express 5 + Prisma + PostgreSQL + Redis + Cloudinary** on the backend and **Next.js 16 + Tailwind CSS v4** on the frontends.

> **Reference Implementation**: The modules in this starter use a **Hotel Management** domain (`Hotels`, `HotelStaff`, `SecurityRoles`) as a complete working example so you can clone, rename the tenant/domain models, and reuse the entire auth, RBAC, OTP, Redis, and Cloudinary architecture in any multi-tenant SaaS project.

---

## Project Structure

```text
hotel-management/
├── backend/       # Express 5 REST API, Prisma ORM, Redis, Cloudinary, RBAC middleware
├── admin-panel/   # Hotel Admin & Staff Portal (Next.js 16 Pages Router)
└── super-admin/   # Platform Super Admin Portal (Next.js 16 Pages Router)
```

- [Backend Documentation](./backend/README.md)
- [Admin Panel Documentation](./admin-panel/README.md)
- [Super Admin Documentation](./super-admin/README.md)

---

## Key Features

- **Multi-Tenant Hotel Onboarding**: 3-step signup with interactive Leaflet map picker (satellite + street view, reverse geocoding), auto-generated hotel slug with Redis Bloom filter availability check, and automatic `EMP-001` Hotel Admin creation.
- **Dynamic RBAC (Role-Based Access Control)**: Per-hotel roles (`Hotel Admin`, `Manager`, `Cashier`, custom roles) with module-level `canRead`, `canCreate`, `canUpdate`, and `canDelete` enforcement on both frontend UI and backend middleware.
- **Security & Authentication**:
  - AES-encrypted password transport between frontend and backend.
  - HTTP-only JWT cookie authentication.
  - 5-attempt login & old-password lockout with admin unblock support.
  - Redis-stored 6-digit OTPs with 60-second resend cooldown for password resets, profile contact changes, and hotel settings updates.
- **Media Storage**: Hotel logos and staff profile pictures uploaded directly to Cloudinary with click-to-preview modal support.
- **Super Admin Controls**: Platform-wide KPIs, paginated hotel directory with 500ms debounced search, hotel detail tabs (Info + Staff), and hotel/staff activation controls.

---

## Quick Start

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **PostgreSQL** (local or Supabase)
- **Redis** (local `127.0.0.1:6379` or Upstash / Redis Cloud)
- **Cloudinary** account (for logo & avatar uploads)

### 1. Setup Backend

```bash
cd backend
cp .env.example .env
# Fill in DATABASE_URL, DIRECT_URL, JWT_SECRET, REDIS_URL, and CLOUDINARY_* in .env
npm install
npx prisma generate
npx prisma db push
npm run seed
npm run dev
```

Backend runs on `http://localhost:5000`.

### 2. Setup Admin Panel

```bash
cd admin-panel
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:3000`.

### 3. Setup Super Admin

```bash
cd super-admin
cp .env.example .env
npm install
npm run dev -- -p 3001
```

Open `http://localhost:3001`.

---

## Default Seed Credentials

Running `npm run seed` in `backend/` seeds:
- **System Modules** (`dashboard`, `users`, `roles`, `settings`, etc.)
- **Default Super Admin** (change password in production):
  - Email: `admin@gmail.com`
  - Password: `Admin@123`

---

## Environment & Security Notes

- Never commit `.env` files. Only `.env.example` files with placeholder values are tracked in Git.
- Make sure `FRONTEND_ENCRYPTION_KEY` in `backend/.env` matches `NEXT_PUBLIC_FRONTEND_ENCRYPTION_KEY` in `admin-panel/.env` and `super-admin/.env`.
# multi-tenant-rbac-starter
