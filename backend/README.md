# HotelSuite — Backend API

Express 5 + Prisma + PostgreSQL + Redis backend powering both `admin-panel` and `super-admin`.

---

## Tech Stack

- **Runtime & Framework**: Node.js, Express 5 (`type: "module"`)
- **Database & ORM**: PostgreSQL + Prisma (`@prisma/client`)
- **Validation**: Zod
- **Caching & OTPs**: Redis (`ioredis`) — OTP TTL storage, 60s cooldowns, and hotel slug Bloom filter
- **File Uploads**: Multer (memory storage) + Cloudinary
- **Email**: Nodemailer (falls back to console logging in development if SMTP is not configured)
- **Auth**: JWT (`jsonwebtoken`) + `bcryptjs` + `crypto-js`

---

## Folder Structure

```text
backend/
├── prisma/
│   ├── schema.prisma      # Multi-tenant PostgreSQL schema
│   └── seed.js            # Seeds modules & default Super Admin
├── src/
│   ├── common/
│   │   ├── constants/     # Response messages, error codes, Cloudinary folders
│   │   ├── middleware/    # Auth, RBAC permissions, Multer upload, error handler
│   │   └── utils/         # Redis helpers, Bloom filter, OTP, mail, Cloudinary, crypto
│   ├── config/            # Prisma, Redis, Cloudinary, env config
│   └── modules/
│       ├── auth/          # Super Admin auth
│       ├── hotel-auth/    # Hotel signup, login, forgot/reset password, profile, OTPs
│       ├── hotel-settings/# Hotel details, logo upload, location/contact OTP updates
│       ├── hotel-users/   # Staff CRUD, avatar upload, auto EMP-XXX code, unblock
│       ├── hotels/        # Super Admin hotel directory, KPIs, status toggle
│       └── roles/         # Per-hotel security roles & module permissions
├── .env.example
└── server.js
```

---

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your PostgreSQL (`DATABASE_URL`, `DIRECT_URL`), `JWT_SECRET`, `FRONTEND_ENCRYPTION_KEY`, `REDIS_URL`, `CLOUDINARY_*`, and optional `SMTP_*` values.

3. **Push schema & seed database**:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run seed
   ```

4. **Run the server**:
   ```bash
   npm run dev      # Development with nodemon (port 5000)
   npm start        # Production
   ```

---

## Useful Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server with `nodemon` |
| `npm start` | Start production server |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:push` | Push Prisma schema to PostgreSQL |
| `npm run prisma:migrate` | Run Prisma migrations |
| `npm run seed` | Seed system modules and Super Admin |
