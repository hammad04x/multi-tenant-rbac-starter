# HotelSuite Super Admin — Agent Guidelines & Engineering Rules

<!-- BEGIN:nextjs-agent-rules -->
## Next.js Version Note
This project runs **Next.js 16 (Pages Router)** with **React 19** and **Tailwind CSS v4** (`@tailwindcss/postcss`). Read `node_modules/next/dist/docs/` before introducing unfamiliar Next.js APIs or config options.
<!-- END:nextjs-agent-rules -->

---

## 1. Project Architecture & Scope

- **Project Name**: **HotelSuite Super Admin** (Hotel Management Super Admin Panel).
- **Router & Language**: Next.js **Pages Router** (`src/pages/`) using JavaScript (`.js` / `.jsx`) with `@/*` path alias mapped to `./src/*` in `jsconfig.json`. Do not introduce App Router (`src/app/`) or TypeScript files unless explicitly requested.
- **Directory Conventions**:
  - `src/pages/` — thin route entrypoints (`_app.js`, `_document.js`, `index.js`, `login.js`, `admin/dashboard.js`, etc.).
  - `src/component/common/` — all shared UI primitives (`badges/`, `buttons/`, `cards/`, `icons/`, `input/`, `modals/`, `table/`, `skeleton/`, `tooltip/`, `timePicker/`, `typography/`, barrel exported from `src/component/common/index.js`).
  - `src/component/layout/` — `Layout.jsx`, `AdminNavbar.jsx`, `AdminNavbarSearch.jsx`.
  - `src/component/sidebar/` — `Sidebar.jsx`.
  - `src/component/<feature>/` — feature views (`auth/`, `dashboard/`, etc.).
  - `src/context/` — `AuthContext.jsx`, `SidebarBadgeContext.jsx`.
  - `src/config/` — `navigation.js`.
  - `src/lib/` — `apiClient.js`, `fetcher.js`, `cryptoUtils.js`, `toast.js`, `deepEqual.js`.
  - `src/utils/` — `dateUtils.js`.
  - `src/styles/globals.css` — sole source of theme tokens, font bindings, and shared CSS typography classes.

---

## 2. Zero Hardcoded Colors Rule (Single Source of Truth)

- **STRICTLY FORBIDDEN in any `.js` / `.jsx` / `.css` file outside `src/styles/globals.css`**:
  - Hex literals (`#000`, `#ffffff`, `#172554`, etc.), `rgb(...)`, `rgba(...)`, `hsl(...)`.
  - Default Tailwind color utilities (`text-white`, `bg-white`, `bg-black`, `text-black`, `text-gray-500`, `bg-slate-100`, `bg-blue-600`, `text-red-500`, `border-emerald-200`, etc.).
- **ONLY** use semantic, role-based CSS variables and Tailwind theme aliases defined inside `@theme` in `src/styles/globals.css`.
- If a new color is needed:
  1. Add it to `@theme` in `src/styles/globals.css` using a semantic, role-based name (never literal color names like `--color-blue` or `--color-navy`).
  2. Changing the hex value in `src/styles/globals.css` must update the entire application without changing any variable or class names.

### Semantic Color Token Reference (`src/styles/globals.css`)

| Role | Tailwind Utilities | CSS Variable |
| :--- | :--- | :--- |
| **Primary Brand** | `bg-brand-primary`, `text-brand-primary`, `border-brand-primary` | `--color-brand-primary` |
| **Primary Hover** | `hover:bg-brand-primary-hover` | `--color-brand-primary-hover` |
| **Primary Light / Tint** | `bg-brand-primary-subdued`, `text-brand-primary-subdued` | `--color-brand-primary-subdued` |
| **Primary Emphasis** | `bg-brand-primary-emphasis`, `text-brand-primary-emphasis` | `--color-brand-primary-emphasis` |
| **Secondary Brand** | `bg-brand-secondary`, `hover:bg-brand-secondary-hover`, `bg-brand-secondary-subdued` | `--color-brand-secondary*` |
| **Accent** | `bg-brand-accent`, `hover:bg-brand-accent-hover`, `bg-brand-accent-subdued` | `--color-brand-accent*` |
| **Canvas & Surfaces** | `bg-canvas-base`, `bg-surface-elevated`, `bg-surface-subtle`, `bg-surface-overlay` | `--color-canvas-base`, `--color-surface-*` |
| **Text Hierarchy** | `text-text-primary`, `text-text-secondary`, `text-text-muted`, `text-text-inverted`, `text-text-inverted-muted` | `--color-text-*` |
| **Light Borders** | `border-border-default`, `border-border-subtle`, `border-border-emphasis`, `divide-border-subtle` | `--color-border-*` |
| **Success Status** | `bg-status-success`, `bg-status-success-subdued`, `text-status-success`, `border-status-success` | `--color-status-success*` |
| **Warning Status** | `bg-status-warning`, `bg-status-warning-subdued`, `text-status-warning`, `border-status-warning` | `--color-status-warning*` |
| **Danger Status** | `bg-status-danger`, `bg-status-danger-subdued`, `text-status-danger`, `border-status-danger` | `--color-status-danger*` |
| **Info Status** | `bg-status-info`, `bg-status-info-subdued`, `text-status-info`, `border-status-info` | `--color-status-info*` |
| **Neutral Status** | `bg-status-neutral`, `bg-status-neutral-subdued`, `text-status-neutral` | `--color-status-neutral*` |

---

## 3. Typography & Font Rules

- **Global Font Family**: `"Poppins", sans-serif` MUST be used globally for all UI text.
  - Loaded via Google Fonts `<link>` in `src/pages/_document.js`.
  - Bound to `--font-sans` and `--font-heading` in `src/styles/globals.css`, and applied to `html, body`.
  - **Do not** use `Inter`, `Plus Jakarta Sans`, `font-mono`, or `font-serif`.
- **Global Typography Classes (`src/styles/globals.css`)**:
  - `.page-title` and `.page-description` — MUST be used for all page titles and subtitles (automatically handled via `SectionHeading`, and used directly on `Login.jsx`).
  - `.section-title` and `.section-subtitle` — MUST be used for card headers, table headers/titles, and modal titles.
- **Weight Restraint**:
  - **NEVER** use `font-bold` (`700`) or heavier (`800` / `900`).
  - Use `font-semibold` (`600`) maximum for titles and KPI values, `font-medium` (`500`) for table headers, badges, buttons, nav items, and labels, and `font-normal` (`400`) for body copy.

---

## 4. Border Radius & Border Contrast Rules

- **Maximum Border Radius**: Never exceed `rounded-md` (`6px`) on any UI component (`rounded-none`, `rounded-xs`, `rounded-sm`, `rounded`, `rounded-md` only).
- **Forbidden Radius Utilities**: `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`, `rounded-full` (only the browser scrollbar thumb CSS in `globals.css` may use `9999px`).
- **Light Borders**: Keep borders soft using `border-border-default` and `border-border-subtle` paired with `shadow-2xs` on elevated `Card` surfaces. Never add heavy dark borders or permanent vertical borders between table columns.

---

## 5. Mandatory Common Components (`@/component/common`)

**NEVER** duplicate raw tables, inputs, selects, KPI cards, modals, badges, or icon imports in feature components or pages. Always import shared primitives from `@/component/common` and icons from `@/component/common/icons`:

1. **`Button`** (`src/component/common/buttons/Button.jsx`)
   - Use for all submit, action, filter pill, timeframe tab, pagination, close, and navigation link (`href`) buttons.
   - Variants: `primary`, `secondary`, `outline`, `ghost`, `danger`, `dangerGhost`. Sizes: `xs`, `sm`, `md`, `lg`, `icon`.
   - Always check `React.isValidElement(Icon)` before rendering icon props because `lucide-react` icons are `forwardRef` objects (`typeof === "object"`).
2. **`Input`** (`src/component/common/Input/Input.jsx`)
   - Use for all `<input>` (`text`, `password`, `numeric`, search) and `<select>` (`type="select"`) controls.
   - Never write raw `<input>` or `<select>` elements outside `Input.jsx`.
3. **`Badge` & `resolveBadgeVariant`** (`src/component/common/badges/Badge.jsx`)
   - Use for all status tags and metric trend pills.
   - Prefer passing `status={row.status}` so status-to-variant mapping stays centralized in `Badge.jsx` (do not store redundant `statusVariant` properties in row data).
4. **`Card`** (`src/component/common/cards/Card.jsx`)
   - Use for all elevated white panels, filter bars, auth cards, chart wrappers, and dropdown menus (`padding="none" | "sm" | "md" | "lg"`).
5. **`KpiCard`** (`src/component/common/cards/KpiCard.jsx`)
   - Use for all KPI metric cards across `Dashboard`, `Orders`, `Devices`, `Brands`, and any new overview pages (`tone="primary" | "success" | "warning" | "danger" | "info"`).
6. **`SectionHeading`** (`src/component/common/typography/SectionHeading.jsx`)
   - Use at the top of every module view; renders `.page-title`, `.page-description`, and optional right-aligned `action` controls.
7. **`CommonTable` & `ActionModal`** (`src/component/common/tables/`)
   - **Never** write raw `<table>` elements outside `CommonTable.jsx`.
   - Table Header (`<thead>`): Uses `bg-brand-primary-subdued` with `text-brand-primary`, `text-[13px]`, `font-medium`, and Title Case labels (never `uppercase` or `tracking-wider`).
   - Always include an `Action` column (`{ key: "action", label: "Action", type: "action", actions: [...] }`). `CommonTable` pins it with `sticky right-0 z-10`, opaque background matching row hover, **no static vertical border line**, and dynamic scroll-only shadow (`hasRightOverflow`) when columns scroll horizontally beneath it.
   - Clicking the `MoreVertical` trigger opens the portal-based `ActionModal` anchored cleanly inside viewport bounds.
   - Pagination is enabled by default (`hidePagination` opts out) and works out-of-the-box in client-side mode (`defaultPageSize = 5`, `pageSizeOptions = [5, 10, 20, 50]`) or controlled mode (`pagination`, `onPageChange`, `onPageSizeChange`).
8. **Common Modals** (`src/component/common/modals/`)
   - All modals must compose `BaseModal` (portal, backdrop overlay, `Escape` handling, body scroll lock) and keep `max-w-lg` width with compact vertical padding (`py-3` header/footer, `py-4` body).
   - **`DetailModal`**: Read-only inspection modal for viewing row fields and status.
   - **`ConfirmModal`**: Confirmation dialog (`title`, `description`, `confirmText`, `confirmVariant`, `isLoading`) for state-changing actions.
   - **`DeleteModal`**: Destructive deletion confirmation requiring the user to type `confirmText` (the item's product name or order ID, not a numeric security code) in a full-width labeled `<Input>` stacked below the prompt (not side-by-side on one line).
9. **Centralized Icons** (`src/component/common/icons/index.js`)
   - **ONLY** `src/component/common/icons/index.js` may import from `lucide-react`.
   - Every other file (components, layout, data/navigation) must import icons from `@/component/common/icons`.
   - Note: `lucide-react` exports `React.forwardRef` objects (`typeof === "object"`). Always render via `<IconComponent />` or guard with `React.isValidElement(...)`, never `{IconComponent}` directly.

---

## 6. Layout, Routing & Auth Rules

- **Login Routes**: Both `/` (`src/pages/index.js`) and `/login` (`src/pages/login.js`) render `<Login />` without `<Layout>`.
- **Auth Guard**: `AuthContext` (`src/context/AuthContext.js`) manages session state (`localStorage`) and redirects unauthenticated visits on protected routes to `/login`, and authenticated visits on `/` or `/login` to `/dashboard`.
- **Fixed Shell (`src/component/layout/Layout.jsx`)**:
  - Uses `h-dvh overflow-hidden` on the outer shell with `overflow-y-auto overflow-x-hidden` on `<main>` so `Navbar` and desktop `Sidebar` stay fixed and never scroll away.
  - `Navbar.jsx` keeps quick module search visible on both mobile and desktop (`getSearchablePages()`).
  - `Sidebar.jsx` reads strictly from `menuItems` in `src/data/navigation.js` and auto-expands parent modules when a child route is active.

---

## 7. Responsive Design Rules

- Support `320px` mobile, tablet (`sm`/`md`), and desktop (`lg`/`xl`) without horizontal page overflow:
  - Wrap wide tables and multi-bar charts in `overflow-x-auto`.
  - Table pagination must render `Showing X–Y of Z` (left) + `Per page` (right) on row 1 and centered page buttons on row 2 for `< lg`, collapsing to a single horizontal row on `lg+`.
  - Filter bars stack cleanly on small screens (`flex-col sm:flex-row` or `flex-col lg:flex-row`) with `w-full` inputs on mobile.

---

## 8. Mandatory Verification Checklist Before Finishing Any Task

Run these checks from `/home/hammad_jagarala/Projects/hammad/pp/hotel-management/super-admin` after edits:

```bash
# 1. Zero hardcoded/literal colors outside globals.css
grep -rnE "(#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(|(text|bg|border|ring|fill|stroke|divide)-(white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(-[0-9]+)?)" src/ --exclude=globals.css

# 2. Zero forbidden border radii or heavy font-bold
grep -rnE "(rounded-(lg|xl|2xl|3xl|full)|font-bold)" src/

# 3. Raw table/input/select only inside CommonTable.jsx and Input.jsx
grep -rnE "<(table|input|select)\b" src/

# 4. Direct lucide-react imports only in src/component/common/icons/index.js
grep -rn "lucide-react" src/

# 5. Production Next.js build must succeed with 0 errors
npm run build
```

