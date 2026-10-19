<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Aeromax Engineering - Master AI Agent Guidelines

Welcome, AI Agent! This file is your operational manual for developing, refactoring, and maintaining the **Aeromax Engineering** platform. Follow these instructions strictly to ensure lightning-fast, high-quality, and bug-free contributions.

---

## 1. Project Overview & Core Tech Stack

Aeromax Engineering is a high-performance web platform built for an industrial MEP (Mechanical, Electrical, Plumbing), HVAC, and civil engineering firm.

| Layer | Technology | Version & Notes |
| :--- | :--- | :--- |
| **Framework** | [Next.js](https://nextjs.org) | **16.4.2** (Turbopack, Cache Components, Partial Prefetching enabled) |
| **Runtime UI** | [React](https://react.dev) | **19.3.0** |
| **Styling** | [Tailwind CSS](https://tailwindcss.com) | **v4** with CSS variables (`globals.css`) |
| **Authentication** | [NextAuth (Auth.js)](https://authjs.dev) | **v5 beta** (Credentials Provider, Encrypted JWT sessions) |
| **ORM** | [Prisma](https://www.prisma.io) | **6.4.1** (Supports Transaction Pooler `:6543` and Direct `:5432`) |
| **Database** | [Supabase PostgreSQL](https://supabase.com) | Relational store with PgBouncer connection pooling |
| **Asset Storage** | [Supabase Storage](https://supabase.com/docs/guides/storage) | Bucket `aeromax-media` for project images and specs |
| **Icons** | [Lucide React](https://lucide.dev) | Clean, tree-shakeable SVG icons |
| **Dialogs / UI** | `@radix-ui/react-dialog`, `@radix-ui/react-slot` | Accessible Shadcn UI primitives |

---

## 2. Inviolable Architectural Axioms (Read Before Writing Code)

### 1. Server Actions ONLY for CRUD (NO REST APIs)
- **Rule**: Under NO circumstances create custom REST API route handlers (`app/api/*`) for data ingestion, project editing, status updates, or file uploads.
- **Location**: All CRUD operations must be defined as Server Actions in the [`actions/`](file:///d:/Abdul%20Basit/Freelance/aeromax/actions) directory:
  - `actions/inquiries.ts`: Ingestion, queries, status updates.
  - `actions/projects.ts`: Project querying, creation, draft toggling.
  - `actions/upload.ts`: Direct multipart file uploads to Supabase Storage.
  - `actions/security.ts`: Security telemetry and audit logs.
- **Allowed API Routes**: The **only** route permitted under `app/api/` is `app/api/auth/[...nextauth]/route.ts`, which is required by NextAuth v5 for session token exchange.

### 2. Next.js 16 Proxy Convention
- **Rule**: Do NOT create or edit `middleware.ts`. Next.js 16 uses the **Proxy convention** located in [`proxy.ts`](file:///d:/Abdul%20Basit/Freelance/aeromax/proxy.ts) (`export async function proxy(req: NextRequest)`).
- **Scope**: Route protection (`/admin/*`), rate limiting on auth endpoints, open-redirect sanitization, and security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).

### 3. Asynchronous Header & Cookie APIs
- **Rule**: In Next.js 16, `headers()` and `cookies()` from `next/headers` return Promises and **must be awaited**:
  ```typescript
  const headersList = await headers();
  const ip = getClientIp(headersList);
  ```

### 4. Static Prerendering & Cache Components
- **Dynamic Route Prerendering**: Any dynamic route (`[slug]`) with `cacheComponents: true` must export a `generateStaticParams()` function (e.g. `app/projects/[slug]/page.tsx` and `app/services/[slug]/page.tsx`).
- **Client Search Params**: Any client component consuming `useSearchParams()` must be wrapped in a `<Suspense>` boundary to prevent static prerender de-optimization.
- **Dynamic Time Evaluation**: Avoid invoking `new Date()` directly in component render trees during static generation. Use a static year (`2025`) or evaluate inside a `useEffect` hook.

### 5. Clean Public Experience (No Admin Links)
- **Rule**: Never expose links to `/admin` or `/admin/login` on the public landing page, header, or footer. Administrative users access `/admin` by typing the URL directly.

### 6. Centralized Feedback Dialog
- **Rule**: Use the global feedback dialog hook `useFeedback()` from [`context/feedback-context.tsx`](file:///d:/Abdul%20Basit/Freelance/aeromax/context/feedback-context.tsx) for all error, success, and confirmation popups. Do not install alternative toast libraries.
  ```typescript
  const { showSuccess, showError, showWarning, showConfirm } = useFeedback();
  ```

### 7. Dual-Mode Data Resilience
- **Rule**: The data access layer in [`lib/store.ts`](file:///d:/Abdul%20Basit/Freelance/aeromax/lib/store.ts) automatically uses Supabase PostgreSQL when `DATABASE_URL` is set, and falls back to an in-memory store if offline. Keep both modes operational.

---

## 3. Directory Structure

```
aeromax/
├── actions/                 # Next.js Server Actions (CRUD Layer)
│   ├── inquiries.ts         # Ingestion, queries, status updates
│   ├── projects.ts          # Project publishing, draft toggling, queries
│   ├── security.ts          # Telemetry, active rate-limit tokens, audit logs
│   └── upload.ts            # Multipart file upload to Supabase Storage
├── app/                     # App Router (Pages, Layouts, Error boundaries)
│   ├── admin/               # Protected Admin Management Shell
│   │   ├── inquiries/       # Lead inquiry workflow table
│   │   ├── login/           # Credentials login interface with rate-limiting
│   │   ├── projects/        # Project portfolio editor & media uploader
│   │   ├── security/        # Real-time telemetry & audit trails
│   │   ├── layout.tsx       # Admin sidebar & session manager
│   │   └── page.tsx         # Operational overview with KPI cards
│   ├── api/
│   │   └── auth/            # NextAuth v5 session handler ONLY
│   ├── projects/            # Public engineering project catalog & detail pages
│   ├── services/            # Mechanical, Electrical, Plumbing, HVAC capabilities
│   ├── error.tsx            # Global client-side error boundary
│   ├── globals.css          # Tailwind CSS v4 variables & brand styling
│   ├── layout.tsx           # Root layout mounting GlobalFeedbackDialog
│   ├── not-found.tsx        # Branded 404 recovery page
│   └── page.tsx             # Interactive landing page with CAD hero & contact desk
├── components/              # Shared UI Components
│   ├── ui/                  # Accessible Shadcn primitives (dialog, button, badge)
│   ├── global-feedback-dialog.tsx  # Modal popup for alerts and confirmations
│   ├── public-footer.tsx    # Corporate site footer
│   └── public-header.tsx    # Glassmorphism navigation bar
├── context/
│   └── feedback-context.tsx # React Context exposing useFeedback() hook
├── docs/                    # In-depth architectural & design documentation
│   ├── ARCHITECTURE.md      # System topology & data flow
│   ├── DESIGN_SYSTEM.md     # Design tokens, CAD styling, typography
│   ├── SERVER_ACTIONS.md    # Action conventions, validation & revalidation
│   ├── DATABASE_AND_PRISMA.md # Schema models, indexing, migrations
│   ├── STORAGE_ARCHITECTURE.md # Supabase Storage & image optimization
│   ├── SECURITY_AND_AUTH.md # NextAuth v5, rate limiting, security proxy
│   ├── SUPABASE_SETUP.md    # Step-by-step Supabase deployment guide
│   └── AI_AGENT_GUIDELINES.md # Step-by-step contribution checklist
├── lib/                     # Singletons, Utilities & Helpers
│   ├── prisma.ts            # Global PrismaClient singleton
│   ├── rate-limit.ts        # Sliding-window token bucket algorithm
│   ├── store.ts             # Dual-mode data access layer (Prisma + fallback)
│   ├── supabase.ts          # Supabase client & Storage API helpers
│   └── utils.ts             # Tailwind class merger (cn)
├── prisma/
│   └── schema.prisma        # Database schema models for PostgreSQL
├── proxy.ts                 # Next.js 16 route protection & security proxy
├── auth.ts                  # NextAuth v5 configuration & bcrypt auth
├── .cursorrules             # Rules for Cursor IDE autonomous coding agents
├── CLAUDE.md                # Quick-reference cheat sheet for Claude Code
├── GEMINI.md                # Operational manual for Google Antigravity & Gemini
└── package.json             # Dependencies and scripts
```

---

## 4. Developer Command Cheat Sheet

```bash
# 1. Start development server with Turbopack
npm run dev

# 2. Run ESLint (must pass with 0 errors and 0 warnings)
npm run lint

# 3. Compile Next.js production build & static pages
npm run build

# 4. Start production server
npm run start

# 5. Regenerate Prisma Client TypeScript types
npx prisma generate

# 6. Push Prisma schema changes directly to Supabase PostgreSQL
npx prisma db push

# 7. Open Prisma Studio interactive GUI
npx prisma studio
```

---

## 5. Verification Checklist for Every Change

Before completing any task, an AI agent MUST verify:
- [ ] `npm run lint` exits with code 0 (0 errors, 0 warnings).
- [ ] `npm run build` exits with code 0 (all static routes prerender cleanly).
- [ ] No raw `<a>` tags used for internal navigation (always use `next/link`).
- [ ] No REST API routes created under `app/api/` (use `actions/` instead).
- [ ] Existing comments and docstrings unrelated to your changes are preserved.

