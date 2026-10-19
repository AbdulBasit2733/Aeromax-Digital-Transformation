# Aeromax Engineering - Server Actions Architecture & Guide

Aeromax Engineering strictly adopts **Next.js Server Actions** for all data ingestion, modification, media uploads, and administrative queries, completely eliminating custom REST API routes.

---

## 1. Why Server Actions instead of REST APIs?

1. **End-to-End Type Safety**: Server Action arguments and return values are statically checked by TypeScript at compile-time without maintaining redundant API contracts or DTO schemas.
2. **CSRF & Origin Verification**: Next.js automatically validates action requests using `Host` and `Origin` headers, neutralizing cross-site request forgery attacks out of the box.
3. **No Redundant API Endpoints**: Removes the overhead of maintaining `app/api/*` routes, JSON parsers, and custom response status boilerplate.
4. **Instant Cache Revalidation**: Mutations execute `revalidatePath()` directly on the server to invalidate static prerender caches instantaneously.

---

## 2. Directory Layout & Actions Inventory

All actions reside in the [`actions/`](file:///d:/Abdul%20Basit/Freelance/aeromax/actions) directory:

```
actions/
├── inquiries.ts   # Client consultation submissions, queries, status updates
├── projects.ts    # Engineering portfolio query, creation, draft toggling
├── upload.ts      # Direct multipart file uploads to Supabase Storage
└── security.ts    # Real-time telemetry, rate-limit buckets, audit logs
```

---

## 3. Standard Return Interface (`ActionResult<T>`)

Every Server Action returns a uniform promise resolving to `ActionResult<T>`:

```typescript
export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  retryAfter?: number; // Present when rate-limited
}
```

---

## 4. Inquiries Actions (`actions/inquiries.ts`)

### 1. `submitInquiryAction`
- **Purpose**: Handles client inquiries submitted from the public landing page.
- **Security**: Validates IP via `await headers()` against the sliding-window contact rate limiter (max 5 requests per 10 minutes).
- **Validation**: Ensures name length $\ge 2$, regex email validation, and message length $\ge 5$.
- **Cache Revalidation**: Invalidates `/admin` and `/admin/inquiries`.
```typescript
const result = await submitInquiryAction({
  name: "Sunil Deshmukh",
  email: "s.deshmukh@company.com",
  phone: "+91 98000 00000",
  service: "HVAC",
  message: "Need 88 HP VRF system for industrial plant in Waluj MIDC.",
});
```

### 2. `getInquiriesAction`
- **Purpose**: Fetches all submitted inquiries for the admin dashboard and lead workflow table.
- **Return Data**: Array of `Inquiry` items.

### 3. `updateInquiryStatusAction`
- **Purpose**: Transitions inquiry workflow state (`new` $\rightarrow$ `reviewed` $\rightarrow$ `responded` $\rightarrow$ `archived`).
- **Cache Revalidation**: Calls `revalidatePath("/admin")` and `revalidatePath("/admin/inquiries")`.

---

## 5. Projects Actions (`actions/projects.ts`)

### 1. `getProjectsAction`
- **Purpose**: Returns all engineering projects for the portfolio catalog and administrative editor.

### 2. `createProjectAction`
- **Purpose**: Validates title, generates slug, and inserts a new project.
- **Cache Revalidation**: Invalidates `/`, `/projects`, `/projects/[slug]`, and `/admin/projects`.

### 3. `toggleProjectPublishedAction`
- **Purpose**: Toggles project visibility (draft vs. published live).

---

## 6. Supabase Storage Media Upload Action (`actions/upload.ts`)

- **Purpose**: Accepts multipart `FormData` directly from the Admin Projects modal, validates size and MIME type, streams bytes to Supabase Storage, and returns the public CDN URL.
- **Security Features**:
  1. File size limit: 10MB maximum.
  2. MIME type allowlist: `image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`, `application/pdf`.
  3. Filename sanitization to prevent directory traversal.
  4. Uses `SUPABASE_SERVICE_ROLE_KEY` solely within the server environment.

```typescript
const formData = new FormData();
formData.append("file", fileInput.files[0]);

const res = await uploadProjectMediaAction(formData);
if (res.success && res.data) {
  console.log("Public CDN URL:", res.data.url);
}
```

---

## 7. Security Telemetry Action (`actions/security.ts`)

- **Purpose**: Queries active sliding-window rate-limiting trackers, system posture checks, and recent security audit logs for the administrative security console (`/admin/security`).
