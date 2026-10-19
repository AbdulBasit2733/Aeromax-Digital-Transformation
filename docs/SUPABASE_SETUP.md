# Aeromax Engineering - Supabase & PostgreSQL Setup Guide

This guide provides end-to-end instructions for provisioning and connecting **Supabase PostgreSQL** and **Supabase Storage** with **Prisma ORM** in Aeromax Engineering.

---

## 1. Create a Supabase Project

1. Log in to [Supabase](https://supabase.com) and click **"New Project"**.
2. Fill in the project details:
   - **Name**: `aeromax-engineering` (or your preferred name)
   - **Database Password**: Choose a strong password and save it securely.
   - **Region**: Select the region closest to your user base (e.g., `ap-south-1` Mumbai or `eu-central-1` Frankfurt).
3. Click **"Create new project"** and wait for the database initialization to complete.

---

## 2. Obtain PostgreSQL Connection Strings for Prisma

Prisma connects to Supabase using two connection strings:
1. **`DATABASE_URL` (Transaction Pooler)**: Used for runtime queries in serverless and Edge environments.
2. **`DIRECT_URL` (Direct Connection)**: Used by Prisma CLI for migrations and schema introspection.

### How to get the connection strings:
1. Go to **Project Settings** (gear icon in the left sidebar) $\rightarrow$ **Database**.
2. Scroll to the **Connection parameters** section.
3. Select the **URI** tab:
   - Check **"Use connection pooling"** and select **Mode: Transaction** (Port `6543`).
   - Copy this URI as your `DATABASE_URL`:
     ```env
     DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
     ```
   - Uncheck **"Use connection pooling"** to view the direct connection on Port `5432`.
   - Copy this URI as your `DIRECT_URL`:
     ```env
     DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
     ```

> [!IMPORTANT]
> If your database password contains special characters (e.g. `@`, `#`, `?`, `/`), you must URL-encode them (e.g. `@` becomes `%40`).

---

## 3. Configure Supabase Storage

Aeromax Engineering uses Supabase Storage to store engineering project images, VRF installation photographs, and MEP spec sheets.

### Step 1: Create the Storage Bucket
1. Go to **Storage** in the Supabase Dashboard left menu.
2. Click **"New Bucket"**.
3. Set **Bucket Name**: `aeromax-media`.
4. Enable **"Public Bucket"** (this allows fast CDN image delivery on public pages without signed URLs).
5. Set **File size limit**: `10MB`.
6. Allowed MIME types: `image/jpeg, image/png, image/webp, image/svg+xml, application/pdf`.
7. Click **"Save Bucket"**.

### Step 2: Storage Row Level Security (RLS) Policies
By default, public buckets allow read access. For uploads and management:
- **Public Read Access**: Automatically allowed for public buckets.
- **Server Uploads**: The application uploads via the `SUPABASE_SERVICE_ROLE_KEY` which automatically bypasses RLS on the server.
- Optional SQL Policy in **SQL Editor**:
  ```sql
  -- Allow public read access to aeromax-media
  create policy "Public Access"
  on storage.objects for select
  using ( bucket_id = 'aeromax-media' );
  ```

---

## 4. Retrieve Supabase API Credentials

1. Go to **Project Settings** $\rightarrow$ **API**.
2. Copy the following keys into your `.env.local`:
   - **Project URL**: `https://[PROJECT-REF].supabase.co`
     $$\rightarrow$$ Set as `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key**: `eyJhbGciOiJI...`
     $$\rightarrow$$ Set as `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret** (Reveal key): `eyJhbGciOiJI...`
     $$\rightarrow$$ Set as `SUPABASE_SERVICE_ROLE_KEY`

> [!WARNING]
> The `SUPABASE_SERVICE_ROLE_KEY` has elevated admin privileges that bypass Row Level Security. Never expose it in client-side code or public repositories. It is only read securely on the server (e.g. in `actions/upload.ts`).

---

## 5. Push Schema to Supabase with Prisma

Once `DATABASE_URL` and `DIRECT_URL` are added to `.env.local`:

```bash
# Push Prisma schema directly to your Supabase PostgreSQL database
npx prisma db push

# Generate updated Prisma Client types
npx prisma generate
```

You can inspect and manage your live Supabase database tables directly in your browser using:
```bash
npx prisma studio
```

---

## 6. Environment Variables Checklist

Ensure your `.env.local` has all required keys:

| Variable | Description | Source |
| :--- | :--- | :--- |
| `DATABASE_URL` | Supabase Transaction Pooler (`:6543?pgbouncer=true`) | Supabase Database Settings |
| `DIRECT_URL` | Supabase Direct Connection (`:5432`) | Supabase Database Settings |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project API URL | Supabase API Settings |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Anon JWT Key | Supabase API Settings |
| `SUPABASE_SERVICE_ROLE_KEY` | Private Admin Service Key | Supabase API Settings |
| `SUPABASE_STORAGE_BUCKET` | Storage bucket name (`aeromax-media`) | Supabase Storage Dashboard |
| `AUTH_SECRET` | 32-byte secret for NextAuth v5 session JWTs | `openssl rand -hex 32` |
| `ADMIN_EMAIL` | Admin account email | Custom / Organization |
| `ADMIN_PASSWORD_HASH` | Bcrypt hash for admin password | Pre-configured in `.env.local` |
