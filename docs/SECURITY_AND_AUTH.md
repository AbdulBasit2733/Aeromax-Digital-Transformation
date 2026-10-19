# Aeromax Engineering - Security & Authentication Architecture

This document describes the security controls, authentication mechanisms, rate limiting, and HTTP header protections implemented across the Aeromax Engineering platform.

---

## 1. Authentication Layer (NextAuth v5 / Auth.js)

Configured in [`auth.ts`](file:///d:/Abdul%20Basit/Freelance/aeromax/auth.ts):

### Credentials Provider
- **Password Hashing**: Uses `bcryptjs` with a cost factor of 10.
- **Timing-Attack Resistance**:
  - If a user inputs an unregistered email, the server still executes a constant-time dummy bcrypt comparison against a dummy hash.
  - This guarantees consistent response times, completely preventing account enumeration via timing analysis.
- **Encrypted Session Cookies**:
  - Uses AES-256-CBC encrypted JWT cookies (`authjs.session-token`).
  - Scoped with `HttpOnly` (inaccessible to browser JavaScript) and `SameSite=Lax` (protected against cross-site request forgery).

---

## 2. Next.js 16 Proxy Layer (`proxy.ts`)

Conforms to the modern Next.js 16 **Proxy convention** (replacing deprecated `middleware.ts`):

```mermaid
flowchart TD
    Request["Incoming HTTP Request"] --> Proxy["proxy.ts"]
    Proxy --> CheckAuth{"Is /api/auth or /admin/login?"}
    CheckAuth -- Yes --> RateLimitCheck{"Rate limit exceeded?"}
    RateLimitCheck -- Yes --> Block429["Return 429 Too Many Requests"]
    RateLimitCheck -- No --> AttachHeaders["Attach Security Headers"]
    CheckAuth -- No --> CheckAdmin{"Is /admin/* Route?"}
    CheckAdmin -- Yes --> SessionCheck{"Valid Auth Session Cookie?"}
    SessionCheck -- No --> RedirectLogin["Redirect to /admin/login"]
    SessionCheck -- Yes --> AttachHeaders
    CheckAdmin -- No --> AttachHeaders
    AttachHeaders --> Next["Proceed to App Router"]
```

### Route Guard & Open-Redirect Protection
- Any unauthenticated attempt to access `/admin` or sub-routes redirects to `/admin/login?callbackUrl=...`.
- The `callbackUrl` parameter is validated to ensure it starts with `/admin`, preventing malicious open-redirect attacks to external URLs.

### HTTP Security Headers Appended
| Header | Value | Purpose |
| :--- | :--- | :--- |
| `X-Frame-Options` | `DENY` | Prevents iframe embedding and clickjacking attacks |
| `X-Content-Type-Options` | `nosniff` | Prevents browser MIME-type sniffing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Minimizes leakage of path and query params |

---

## 3. Sliding-Window Rate Limiting (`lib/rate-limit.ts`)

Aeromax uses an in-memory sliding-window token bucket algorithm with automatic expired-tracker cleanup:

1. **Authentication Limiter**:
   - Window: **15 minutes**.
   - Max Attempts: **5 attempts per IP**.
   - Returns `HTTP 429` with `Retry-After` seconds upon exhaustion.
2. **Contact Form Action Limiter**:
   - Window: **10 minutes**.
   - Max Messages: **5 submissions per IP**.
   - Prevents spamming consultation submissions to the engineering desk.

---

## 4. Service Role Key Isolation

- The `SUPABASE_SERVICE_ROLE_KEY` bypasses PostgreSQL Row Level Security and has administrative storage access.
- It is **never** prefixed with `NEXT_PUBLIC_` and is strictly confined to server-side code (e.g. `actions/upload.ts`).
- Client browsers only ever receive the public CDN URL of uploaded assets.
