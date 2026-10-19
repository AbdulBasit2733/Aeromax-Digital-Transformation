# Aeromax Engineering - Supabase Storage Architecture

This document describes the design, configuration, and implementation of **Supabase Storage** for the Aeromax Engineering platform.

---

## 1. Storage Architecture

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin User
    participant AdminUI as Project Manager (/admin/projects)
    participant Action as Server Action (actions/upload.ts)
    participant Supabase as Supabase Storage (aeromax-media)
    participant CDN as Supabase Global CDN

    Admin->>AdminUI: Select Project Media (JPG, PNG, WebP)
    AdminUI->>Action: uploadProjectMediaAction(formData)
    Note over Action: Validate MIME type & file size (max 10MB)
    Action->>Supabase: upload(projects/timestamp-filename) via Service Role Key
    Supabase-->>Action: Storage Object Created
    Action->>Supabase: getPublicUrl(path)
    Supabase-->>Action: Return Public CDN URL
    Action-->>AdminUI: { success: true, data: { url, path } }
    AdminUI->>Admin: Preview Image & Save Project
    Admin->>CDN: Public users load asset via fast global CDN
```

---

## 2. Bucket Configuration

| Setting | Value | Rationale |
| :--- | :--- | :--- |
| **Bucket Name** | `aeromax-media` | Centralized repository for all engineering media |
| **Public Bucket** | `Enabled` | Fast public asset delivery without signed token latency |
| **File Size Limit** | `10 MB` | Accommodates high-resolution project photos |
| **Allowed MIME Types** | `image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`, `application/pdf` | Strict allowlist preventing non-media or script uploads |

---

## 3. Directory Layout in Bucket

Inside `aeromax-media`:
```
aeromax-media/
├── projects/              # Photographs of completed commercial installations
│   ├── 1792398000000-abs_airtech_chiller.webp
│   └── 1792398100000-nathfoil_bluestar_vrf.png
├── blueprints/            # Engineering schematics and airflow designs
│   └── 1792398200000-ductwork_layout.pdf
└── branding/              # Vector logos and identity graphics
    └── logo_mark.svg
```

---

## 4. Helper Library (`lib/supabase.ts`)

Exported functions in [`lib/supabase.ts`](file:///d:/Abdul%20Basit/Freelance/aeromax/lib/supabase.ts):

```typescript
import {
  uploadToSupabaseStorage,
  deleteFromSupabaseStorage,
  getSupabasePublicUrl,
} from "@/lib/supabase";

// Upload a buffer
const result = await uploadToSupabaseStorage(buffer, "system.webp", "image/webp");

// Delete an obsolete asset
await deleteFromSupabaseStorage("projects/old.jpg");

// Resolve public URL from bucket path
const cdnUrl = getSupabasePublicUrl("projects/hero.png");
```

---

## 5. Next.js Image Optimization

Configured in [`next.config.ts`](file:///d:/Abdul%20Basit/Freelance/aeromax/next.config.ts):

```typescript
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};
```
This enables automatic responsive image compression (WebP/AVIF), caching, and layout stability.
