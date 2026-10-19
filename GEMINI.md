# GEMINI.md - Google Antigravity & Gemini Agent Operational Manual

Welcome, Gemini / Antigravity Agent! This document is your dedicated system manual for developing, refactoring, and maintaining the **Aeromax Engineering** platform.

---

## 1. Project Overview & Tech Stack

Aeromax Engineering is a high-performance industrial MEP (Mechanical, Electrical, Plumbing), commercial HVAC, and civil engineering web platform.

| Subsystem | Technology | Version / Configuration |
| :--- | :--- | :--- |
| **Framework** | Next.js | `16.4.2` (Turbopack, Cache Components, Partial Prefetching) |
| **UI Library** | React | `19.3.0` |
| **Styling** | Tailwind CSS | `v4` with CSS theme variables in `app/globals.css` |
| **Authentication** | NextAuth (Auth.js) | `v5 beta` (Credentials Provider, constant-time bcrypt verification) |
| **ORM** | Prisma | `6.4.1` (Transaction Pooler `:6543`, Direct `:5432`) |
| **Database** | Supabase PostgreSQL | Managed relational store with PgBouncer connection pooling |
| **Asset Storage** | Supabase Storage | Bucket `aeromax-media` for project images & spec sheets |
| **Icons** | Lucide React | Tree-shakeable SVG icons (`MapPin`, `Mail`, `Wind`, `Gauge`, etc.) |
| **Dialogs / Primitives** | Radix UI | `@radix-ui/react-dialog`, `@radix-ui/react-slot` |

---

## 2. Inviolable Architectural Axioms (Strict Constraints)

### 1. Server Actions ONLY for CRUD (Zero REST APIs)
- **Axiom**: Do NOT create REST API route handlers (`app/api/*`) for data ingestion, project editing, or uploads.
- **Location**: All CRUD operations reside in [`actions/`](file:///d:/Abdul%20Basit/Freelance/aeromax/actions):
  - `actions/inquiries.ts`: `submitInquiryAction`, `getInquiriesAction`, `updateInquiryStatusAction`
  - `actions/projects.ts`: `getProjectsAction`, `createProjectAction`, `toggleProjectPublishedAction`
  - `actions/upload.ts`: `uploadProjectMediaAction` (direct multipart upload to Supabase Storage)
  - `actions/security.ts`: `getSecurityDataAction` (telemetry, active rate-limit tokens, audit logs)
- **Permitted API Route**: The **only** route under `app/api/` is `app/api/auth/[...nextauth]/route.ts` (NextAuth v5 session token exchange).

### 2. Next.js 16 Proxy Convention (`proxy.ts`)
- **Axiom**: Do NOT create `middleware.ts`. Next.js 16 uses [`proxy.ts`](file:///d:/Abdul%20Basit/Freelance/aeromax/proxy.ts) (`export async function proxy(req: NextRequest)`).
- **Scope**: Route protection (`/admin/*`), rate limiting on auth endpoints, open-redirect callback sanitization, and security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).

### 3. Asynchronous Header & Cookie APIs
- **Axiom**: In Next.js 16, `headers()` and `cookies()` return Promises and **must be awaited**:
  ```typescript
  const headersList = await headers();
  const ip = getClientIp(headersList);
  ```

### 4. Static Prerendering & Cache Components
- **Dynamic Routes**: All dynamic routes (`[slug]`) with `cacheComponents: true` must export a `generateStaticParams()` function (e.g. `app/projects/[slug]/page.tsx` and `app/services/[slug]/page.tsx`).
- **Search Params**: Client components consuming `useSearchParams()` must be wrapped in `<Suspense>`.
- **Current Time**: Avoid invoking `new Date()` directly in static render trees. Use a static year (`2025`) or evaluate inside a `useEffect` hook.

### 5. Clean Public Experience (No Admin Links)
- **Axiom**: Never expose links to `/admin` or `/admin/login` on the public landing page, header, or footer. Administrative users access `/admin` by typing the URL directly.

### 6. Centralized Feedback Dialog System
- **Axiom**: Use `useFeedback()` from [`context/feedback-context.tsx`](file:///d:/Abdul%20Basit/Freelance/aeromax/context/feedback-context.tsx) for all error, success, and confirmation popups. Do not install alternative toast libraries.
  ```typescript
  const { showSuccess, showError, showWarning, showConfirm } = useFeedback();
  ```

### 7. Dual-Mode Data Resilience
- **Axiom**: The data access layer in [`lib/store.ts`](file:///d:/Abdul%20Basit/Freelance/aeromax/lib/store.ts) automatically uses Supabase PostgreSQL when `DATABASE_URL` is set, and falls back to an in-memory store if offline. Keep both modes operational.

---

## 3. Directory Layout

```
aeromax/
├── actions/                 # Next.js Server Actions (CRUD Layer)
│   ├── inquiries.ts         # Inquiries submission, queries, status transitions
│   ├── projects.ts          # Project publishing, draft toggling, queries
│   ├── security.ts          # Telemetry, active rate-limit tokens, audit logs
│   └── upload.ts            # Multipart file upload to Supabase Storage
├── app/                     # App Router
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
├── .cursorrules             # Rules for Cursor IDE agents
├── AGENTS.md                # Master guidelines for all AI agents
├── CLAUDE.md                # Quick-reference cheat sheet for Claude Code
├── GEMINI.md                # This operational guide for Antigravity & Gemini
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

## 5. Pre-Completion Verification Checklist

Before reporting completion on any task, an Antigravity agent MUST verify:
- [ ] `npm run lint` exits with code 0 (0 errors, 0 warnings).
- [ ] `npm run build` exits with code 0 (all static routes prerender cleanly).
- [ ] No raw `<a>` tags used for internal navigation (always use `next/link`).
- [ ] No REST API routes created under `app/api/` (use `actions/` instead).
- [ ] No admin links present on public landing pages or headers/footers.
- [ ] Documentation integrity preserved (comments, docstrings, and license blocks).
