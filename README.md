# Aeromax Engineering Web Platform

> Considered structural, civil, and MEP engineering solutions built for the future and designed to endure.

Aeromax Engineering is a high-performance web platform built on **Next.js 16**, **React 19**, **Tailwind CSS v4**, **NextAuth v5 (Auth.js)**, **Prisma ORM**, **Supabase PostgreSQL**, and **Supabase Storage**.

---

## 🛠️ Technology Stack

- **Framework**: [Next.js 16.4.2](https://nextjs.org) (App Router, Turbopack, Cache Components, Partial Prefetching)
- **UI & State**: [React 19.3.0](https://react.dev) + `@radix-ui/react-dialog` + `@radix-ui/react-slot`
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com) + [Lucide Icons](https://lucide.dev)
- **Database & ORM**: [Prisma ORM 6.4.1](https://www.prisma.io) + [Supabase PostgreSQL](https://supabase.com)
- **Asset Storage**: [Supabase Storage](https://supabase.com/docs/guides/storage) (`aeromax-media` bucket)
- **Authentication**: [NextAuth v5](https://authjs.dev) (Credentials provider, Bcrypt hashing, Encrypted JWT sessions)
- **Security & Rate Limiting**: In-memory sliding-window token bucket + Next.js 16 `proxy.ts`

---

## 📚 Architectural, Design & AI Agent Documentation

The repository includes dedicated, comprehensive markdown guides:

### Core Architecture & System Specifications
| Guide | Location | Description |
| :--- | :--- | :--- |
| 🏛️ **System Architecture** | **[`docs/ARCHITECTURE.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/docs/ARCHITECTURE.md)** | High-level system topology, App Router model, data flow, subsystem boundaries. |
| 🎨 **Design System** | **[`docs/DESIGN_SYSTEM.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/docs/DESIGN_SYSTEM.md)** | Brand tokens, CAD blueprint styling, typography, Shadcn UI primitives, global feedback dialog. |
| ⚡ **Server Actions Guide** | **[`docs/SERVER_ACTIONS.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/docs/SERVER_ACTIONS.md)** | CRUD layer (`actions/`), type contracts (`ActionResult<T>`), validation, and cache revalidation. |
| 🗄️ **Database & Prisma** | **[`docs/DATABASE_AND_PRISMA.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/docs/DATABASE_AND_PRISMA.md)** | Schema models, indexing, transaction pooler vs direct connection, in-memory fallback. |
| 🪣 **Storage Architecture** | **[`docs/STORAGE_ARCHITECTURE.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/docs/STORAGE_ARCHITECTURE.md)** | Supabase Storage (`aeromax-media`), server-side uploads via Server Action, CDN optimization. |
| 🛡️ **Security & Auth** | **[`docs/SECURITY_AND_AUTH.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/docs/SECURITY_AND_AUTH.md)** | NextAuth v5 credentials, timing attack mitigation, Next.js 16 `proxy.ts`, rate limiting. |

### AI Agent Operational Instructions
| Guide | Location | Target Environment |
| :--- | :--- | :--- |
| 🤖 **Master AI Guidelines** | **[`AGENTS.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/AGENTS.md)** | Comprehensive instructions for all AI agents working on this codebase. |
| 🪐 **Antigravity / Gemini** | **[`GEMINI.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/GEMINI.md)** | Operational manual for Google Antigravity and Gemini CLI agents. |
| ⚡ **Claude Reference** | **[`CLAUDE.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/CLAUDE.md)** | Quick-reference cheat sheet for Claude Code & Anthropic models. |
| 🎯 **Cursor Rules** | **[`.cursorrules`](file:///d:/Abdul%20Basit/Freelance/aeromax/.cursorrules)** | Context and constraints for Cursor IDE autonomous coding agents. |
| 📋 **Agent Contribution Playbook** | **[`docs/AI_AGENT_GUIDELINES.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/docs/AI_AGENT_GUIDELINES.md)** | Step-by-step recipes for actions, pages, and schema changes. |
| 📖 **Supabase Setup** | **[`docs/SUPABASE_SETUP.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/docs/SUPABASE_SETUP.md)** | Step-by-step guide to provisioning Supabase projects, credentials, and buckets. |
| 📋 **Walkthrough Report** | **[`walkthrough.md`](file:///C:/Users/Shoeb%20Khan/.gemini/antigravity/brain/5c0f1579-9843-4c6b-968b-424b07c523ca/walkthrough.md)** | Implementation summary and manual verification instructions. |

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy the template to your local environment file:
```bash
cp .env.example .env.local
```

Configure your credentials:
```env
# Supabase PostgreSQL & Prisma
DATABASE_URL="postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"

# Supabase Storage & API Keys
NEXT_PUBLIC_SUPABASE_URL="https://[REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."
SUPABASE_SERVICE_ROLE_KEY="eyJ..."
SUPABASE_STORAGE_BUCKET="aeromax-media"

# NextAuth v5 Secret
AUTH_SECRET="your-32-byte-hex-secret"

# Default Admin Account
ADMIN_EMAIL="admin@aeromaxengineering.com"
ADMIN_PASSWORD_HASH="$2b$10$uMHVC4oAB29Hi4Z7JnSC2.N/sZncCoIxOWD02FKFVxBhCg9L/c.Ei"
ADMIN_PASSWORD="Aeromax@Admin2025!"
```

### 3. Generate Prisma Client & Push Database Schema
```bash
# Generate TypeScript types
npx prisma generate

# Push schema directly to Supabase PostgreSQL
npx prisma db push
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔒 Security Architecture

1. **Next.js 16 Proxy Layer (`proxy.ts`)**:
   - Replaces legacy middleware with the modern Next.js 16 Proxy convention.
   - Enforces sliding-window rate limiting on `/api/auth/*` and `/admin/login`.
   - Protects all `/admin/*` routes, redirecting unauthenticated traffic to `/admin/login`.
   - Validates callback URLs to neutralize open-redirect vulnerabilities.
   - Attaches strict security headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
2. **Timing-Attack Resistance**:
   - Password verification executes constant-time comparisons even against unknown usernames to eliminate account enumeration via response duration.
3. **Session Cookie Hardening**:
   - Encrypted AES-256-CBC session tokens with `HttpOnly`, `SameSite=Lax`, and path scoping.
4. **Anti-Spam & DoS Protection**:
   - Contact form submissions are capped at 5 requests per 10 minutes per IP with standard `Retry-After` headers.

---

## 📂 Project Structure

```
aeromax/
├── actions/                 # Next.js Server Actions (No REST APIs)
│   ├── inquiries.ts         # Ingestion, filtering, and status updates
│   ├── projects.ts          # Project publishing, draft toggling, and queries
│   ├── security.ts          # Real-time security telemetry & audit log actions
│   └── upload.ts            # Multipart file upload to Supabase Storage
├── app/
│   ├── admin/               # Admin Management Panel
│   │   ├── inquiries/       # Lead & inquiry workflow table
│   │   ├── login/           # Secure login portal with rate limit feedback
│   │   ├── projects/        # Project portfolio catalog editor & image uploader
│   │   ├── security/        # Security posture & real-time audit logs
│   │   ├── layout.tsx       # Admin shell layout with responsive sidebar
│   │   └── page.tsx         # Operations dashboard with KPI metric cards
│   ├── api/
│   │   └── auth/            # NextAuth v5 session handlers only
│   ├── projects/            # Public engineering projects showcase
│   │   ├── [slug]/          # Static prerendered project detail specifications
│   │   └── page.tsx         # Portfolio index catalog
│   ├── services/            # Mechanical, Electrical, Plumbing, HVAC capabilities
│   │   └── [slug]/          # Static prerendered service capability pages
│   ├── error.tsx            # Global client-side error boundary
│   ├── globals.css          # Tailwind v4 theme tokens & styles
│   ├── layout.tsx           # Root layout mounting GlobalFeedbackDialog
│   ├── not-found.tsx        # Branded 404 recovery page
│   └── page.tsx             # Interactive landing page & consultation form
├── components/
│   ├── ui/                  # Accessible Shadcn UI primitives (dialog, button, badge)
│   ├── global-feedback-dialog.tsx  # Central modal popup for errors, alerts, and success
│   ├── public-footer.tsx    # Corporate site footer
│   └── public-header.tsx    # Glassmorphism navigation bar
├── context/
│   └── feedback-context.tsx # React Context exposing useFeedback() hook
├── docs/                    # In-depth architectural & design documentation
│   ├── ARCHITECTURE.md      # System topology & App Router data flow
│   ├── DESIGN_SYSTEM.md     # Color tokens, CAD styling, typography & UI
│   ├── SERVER_ACTIONS.md    # Server Actions CRUD specifications
│   ├── DATABASE_AND_PRISMA.md # Schema models, indexing & connection pooling
│   ├── STORAGE_ARCHITECTURE.md # Supabase Storage & image optimization
│   ├── SECURITY_AND_AUTH.md # NextAuth v5, proxy route guards, rate limiting
│   ├── SUPABASE_SETUP.md    # Step-by-step Supabase deployment instructions
│   └── AI_AGENT_GUIDELINES.md # Step-by-step contribution playbook for agents
├── lib/
│   ├── prisma.ts            # Global PrismaClient singleton for Supabase connection pooling
│   ├── rate-limit.ts        # In-memory sliding-window token bucket algorithm
│   ├── store.ts             # Hybrid data access layer (Prisma PostgreSQL + fallback)
│   ├── supabase.ts          # Supabase client & Storage API helpers
│   └── utils.ts             # Tailwind class merging utility (cn)
├── prisma/
│   └── schema.prisma        # Database schema definitions for Supabase PostgreSQL
├── proxy.ts                 # Next.js 16 route protection & rate limit proxy
├── auth.ts                  # NextAuth v5 configuration & bcrypt auth
├── .cursorrules             # Rules for Cursor IDE autonomous coding agents
├── AGENTS.md                # Master guidelines for all AI agents
├── CLAUDE.md                # Quick-reference cheat sheet for Claude Code
├── GEMINI.md                # Operational manual for Google Antigravity & Gemini
└── package.json             # Dependencies and scripts
```

---

## 🧪 Verification & Build

```bash
# Run ESLint (0 errors, 0 warnings)
npm run lint

# Compile production build & static pages (24/24 static routes generated)
npm run build

# Start production server
npm run start
```
