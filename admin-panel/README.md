# HotelSuite — Hotel Admin Panel

Next.js 16 (Pages Router) frontend for Hotel Admins and Staff members.

---

## Tech Stack

- **Framework**: Next.js 16 (Pages Router), React 19
- **Styling**: Tailwind CSS v4 (design tokens in `src/styles/globals.css`)
- **HTTP & State**: Axios (`src/lib/fetcher.js`), React Context (`AuthContext`)
- **Maps**: Leaflet (interactive location pin picker with satellite/street view)
- **Icons & Notifications**: `lucide-react`, `sileo` toasts

---

## Folder Structure

```text
admin-panel/
├── src/
│   ├── component/
│   │   ├── auth/          # Login, 3-step Hotel Signup, Forgot/Reset Password
│   │   ├── common/        # Reusable Button, Input, Card, Table, Modals, ImagePreviewModal
│   │   ├── layout/        # Dynamic RBAC sidebar, navbar, AdminLayout
│   │   ├── profile/       # My Profile, OTP-verified email/phone edit, Change Password
│   │   ├── settings/      # Hotel Settings, logo upload, map & OTP verification
│   │   └── users/         # Users & Roles tabs, StaffUserModal, AddEditRole
│   ├── context/           # AuthContext (session, permissions, AES password helper)
│   ├── hooks/             # usePermission, useOtpCooldown
│   ├── lib/               # Axios client, API fetchers, toast wrapper
│   └── pages/             # Next.js routes (/login, /signup, /admin/*)
└── .env.example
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
   Ensure `NEXT_PUBLIC_API_BASE_URL` points to your running backend (`http://localhost:5000/api/v1`) and `NEXT_PUBLIC_FRONTEND_ENCRYPTION_KEY` matches `FRONTEND_ENCRYPTION_KEY` in `backend/.env`.

3. **Run development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
