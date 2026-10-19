# Aeromax Engineering - System Architecture

This document outlines the high-level architecture, subsystem boundaries, data flow, and runtime guarantees of the **Aeromax Engineering** web platform.

---

## 1. High-Level System Topology

```mermaid
graph TD
    subgraph ClientBrowser [Client Browser Layer]
        PublicUser["Public User (Catalog, Services, Inquiries)"]
        AdminUser["Admin Staff (Dashboard, Lead Manager, Projects, Telemetry)"]
    end

    subgraph EdgeProxy [Next.js 16 Edge / Proxy Layer]
        Proxy["proxy.ts (Route Protection & Rate Limiting)"]
    end

    subgraph AppRouter [Next.js 16 App Router]
        StaticPages["Static Prerendered Pages (/projects, /services)"]
        AdminPages["Admin Shell & Pages (/admin/*)"]
        NextAuthHandler["NextAuth Route Handler (/api/auth/[...nextauth])"]
    end

    subgraph ServerActions [Next.js Server Actions Layer (actions/)]
        InquiryAction["actions/inquiries.ts (submit, list, update)"]
        ProjectAction["actions/projects.ts (list, create, toggle)"]
        UploadAction["actions/upload.ts (multipart buffer stream)"]
        SecurityAction["actions/security.ts (telemetry, audit logs)"]
    end

    subgraph DataLayer [Data Access & Infrastructure]
        DualStore["lib/store.ts (Hybrid Data Layer)"]
        PrismaClient["lib/prisma.ts (Singleton Client)"]
        PostgresPooler["Supabase Transaction Pooler (:6543)"]
        DirectPostgres["Supabase Direct PostgreSQL (:5432)"]
        SupabaseStorage["Supabase Storage (aeromax-media bucket)"]
        SupabaseCDN["Supabase Global Edge CDN"]
    end

    PublicUser -->|HTTPS| Proxy
    AdminUser -->|HTTPS with Session Cookie| Proxy

    Proxy -->|Pass / Rate Limit| AppRouter
    Proxy -->|Protect /admin/*| AdminPages

    PublicUser -->|Server Action| InquiryAction
    AdminUser -->|Server Action| ProjectAction
    AdminUser -->|Server Action| UploadAction
    AdminUser -->|Server Action| SecurityAction

    InquiryAction --> DualStore
    ProjectAction --> DualStore
    SecurityAction --> DualStore
    UploadAction --> SupabaseStorage

    DualStore --> PrismaClient
    PrismaClient --> PostgresPooler
    PostgresPooler --> DirectPostgres

    PublicUser -->|Load Optimized Images| SupabaseCDN
    SupabaseStorage --> SupabaseCDN
```

---

## 2. Core Architectural Pillars

### Pillar 1: Server Actions-First CRUD Architecture
- Traditional REST API CRUD routes (`/api/projects`, `/api/inquiries`) have been **completely replaced** by Next.js Server Actions in the `actions/` folder.
- **Benefits**:
  - Direct type-safety between server mutation results and React components.
  - Built-in Next.js CSRF protection and origin validation.
  - Zero round-trip JSON serialization boilerplate.
  - Direct invocation of `revalidatePath()` to refresh server caches instantaneously.

### Pillar 2: Next.js 16 Proxy Convention (`proxy.ts`)
- Replaces deprecated `middleware.ts`.
- Runs on every incoming request:
  1. Inspects client IP via `x-forwarded-for` and `x-real-ip`.
  2. Applies in-memory sliding-window token bucket rate limits to auth endpoints.
  3. Validates session cookies for all `/admin/*` routes; redirects unauthenticated traffic to `/admin/login`.
  4. Sanitizes callback URLs to prevent open-redirect vulnerabilities.
  5. Appends security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).

### Pillar 3: Dual-Mode Data Resilience (`lib/store.ts`)
- **Connected Mode**: When `DATABASE_URL` is set, inquiries, projects, and security audit logs synchronize directly to Supabase PostgreSQL via Prisma.
- **Zero-Config Fallback**: If `DATABASE_URL` is unavailable (e.g. initial offline setup, CI/CD runners, local preview), the system transparently utilizes a thread-safe in-memory store so the application and production builds never crash.

### Pillar 4: Supabase Asset Pipeline
- Project photographs and engineering diagrams are streamed via `uploadProjectMediaAction` to the `aeromax-media` Supabase Storage bucket.
- Delivered publicly through Supabase's high-performance edge CDN, optimized on demand by Next.js `<Image />` via `remotePatterns` configuration in `next.config.ts`.

---

## 3. Subsystem Breakdown

| Directory | Purpose | Key Responsibilities |
| :--- | :--- | :--- |
| `actions/` | Server Actions CRUD | Type-safe mutations, input validation, rate-limiting triggers, path revalidation |
| `app/` | App Router | Static catalog pages, service capability pages, admin management console |
| `app/api/auth/` | NextAuth Handler | Encrypted session cookie management, OAuth/credential token exchange |
| `components/ui/` | Shadcn UI Primitives | Accessible Radix UI Dialog, Button, Badge wrappers |
| `context/` | State Management | `FeedbackProvider` supplying `useFeedback()` across all routes |
| `lib/` | Infrastructure Helpers | `prisma.ts`, `rate-limit.ts`, `supabase.ts`, `store.ts` |
| `prisma/` | Relational Schema | PostgreSQL models (`AdminUser`, `Inquiry`, `Project`, `SecurityLog`) |
| `proxy.ts` | Next.js 16 Proxy | Edge request interception, route guards, security headers |
