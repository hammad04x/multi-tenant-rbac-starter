# HotelSuite — Super Admin Panel

Next.js 16 (Pages Router) platform management dashboard for Super Admins.

---

## Tech Stack

- **Framework**: Next.js 16 (Pages Router), React 19
- **Styling**: Tailwind CSS v4 (design tokens in `src/styles/globals.css`)
- **HTTP & State**: Axios (`src/lib/fetcher.js`), React Context (`AuthContext`)
- **Icons & Notifications**: `lucide-react`, `sileo` toasts

---

## Folder Structure

```text
super-admin/
├── src/
│   ├── component/
│   │   ├── auth/          # Super Admin Login & Signup
│   │   ├── common/        # Reusable Button, Input, Card, Table, Modals, ImagePreviewModal
│   │   ├── hotels/        # Hotels directory (KPIs, search, pagination) & Hotel Detail tabs
│   │   └── layout/        # Sidebar, navbar, AdminLayout
│   ├── context/           # AuthContext
│   ├── lib/               # Axios client, API fetchers, toast wrapper
│   └── pages/             # Next.js routes (/login, /signup, /admin/hotels/*)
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

3. **Run development server** (on port `3001` if `admin-panel` is on `3000`):
   ```bash
   npm run dev -- -p 3001
   ```
   Open `http://localhost:3001`.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
