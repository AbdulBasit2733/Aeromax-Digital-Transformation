# Aeromax Engineering - Database & Prisma ORM Specification

This document details the database schema, Prisma ORM configuration, indexing, and connection management running on **Supabase PostgreSQL**.

---

## 1. Relational Schema Model

Defined in [`prisma/schema.prisma`](file:///d:/Abdul%20Basit/Freelance/aeromax/prisma/schema.prisma):

```mermaid
erDiagram
    AdminUser {
        String id PK
        String email UK
        String passwordHash
        String name
        Role role
        DateTime createdAt
        DateTime updatedAt
    }

    Inquiry {
        String id PK
        String name
        String email
        String phone
        String service
        String message
        InquiryStatus status
        DateTime createdAt
        DateTime updatedAt
    }

    Project {
        String id PK
        String slug UK
        String title
        String type
        String location
        String duration
        String scope
        String outcome
        String image
        Boolean published
        DateTime createdAt
        DateTime updatedAt
    }

    SecurityLog {
        String id PK
        DateTime timestamp
        String event
        String ip
        String detail
    }
```

---

## 2. Models Breakdown

### 1. `AdminUser` (`admin_users`)
- `id`: UUID primary key.
- `email`: Unique email identifier for admin login.
- `passwordHash`: Bcrypt-hashed password (cost factor 10).
- `role`: Enum `Role` (`ADMIN`, `EDITOR`, `VIEWER`). Default is `ADMIN`.

### 2. `Inquiry` (`inquiries`)
- `id`: UUID primary key.
- `name`: Full client name.
- `email`: Corporate or contact email.
- `phone`: Contact phone number (optional).
- `service`: Engineering specialty (HVAC, Mechanical, Electrical, Plumbing, Green Energy).
- `message`: Project specifications or facility requirements.
- `status`: Workflow enum `InquiryStatus` (`NEW`, `REVIEWED`, `RESPONDED`, `ARCHIVED`).
- **Indexes**:
  - `@@index([status])`: Fast filtering in the admin lead table.
  - `@@index([createdAt])`: Chronological sorting.

### 3. `Project` (`projects`)
- `id`: UUID primary key.
- `slug`: Unique human-readable URL slug (e.g. `abs-airtech`).
- `title`: Name of client or project facility.
- `type`: System description (e.g., `88 HP Midea VRF System`).
- `location`: Industrial zone or municipality.
- `duration`: Execution turnaround time.
- `scope`: Technical description of materials and piping.
- `outcome`: Performance metrics and efficiency results.
- `image`: Supabase Storage public CDN URL or fallback asset path.
- `published`: Boolean visibility toggle.

### 4. `SecurityLog` (`security_logs`)
- `id`: UUID primary key.
- `timestamp`: Event creation date and time.
- `event`: Classification (`login_success`, `login_failed`, `rate_limited`, `inquiry_received`, `status_updated`).
- `ip`: Client IP address.
- `detail`: Audit payload.

---

## 3. Connection Topology

In serverless and edge environments (Next.js App Router), standard direct connections can quickly exhaust Postgres connection limits. Aeromax uses Supabase's dual-connection model:

1. **Transaction Pooler (`DATABASE_URL`, Port 6543)**:
   - Uses PgBouncer in transaction pooling mode (`?pgbouncer=true`).
   - Handles hundreds of concurrent Server Action requests efficiently.
2. **Direct Connection (`DIRECT_URL`, Port 5432)**:
   - Direct TCP access to PostgreSQL.
   - Required by Prisma CLI for migrations (`npx prisma migrate dev`, `npx prisma db push`).

---

## 4. Singleton PrismaClient (`lib/prisma.ts`)

Prevents multiple Prisma instances from accumulating during local development hot-reloads:

```typescript
import { PrismaClient } from "@prisma/client";

declare global {
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  global.__prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}

export default prisma;
```

---

## 5. Dual-Mode Fallback (`lib/store.ts`)

The data layer supports zero-config offline resilience:
- **Live PostgreSQL Mode**: Synchronizes mutations and queries to PostgreSQL when `DATABASE_URL` is configured.
- **In-Memory Fallback Mode**: Uses a thread-safe in-memory store when `DATABASE_URL` is unset, ensuring tests and production builds complete without requiring external network connectivity.

---

## 6. Common Prisma Commands

```bash
# 1. Regenerate Prisma Client TypeScript types after editing schema.prisma
npx prisma generate

# 2. Push schema changes directly to Supabase PostgreSQL (Development)
npx prisma db push

# 3. Create versioned SQL migration (Production)
npx prisma migrate dev --name init_schema

# 4. Open interactive Prisma Studio web GUI at http://localhost:5555
npx prisma studio
```

