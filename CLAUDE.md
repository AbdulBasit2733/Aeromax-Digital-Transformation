# CLAUDE.md - Aeromax Engineering Reference

This repository is an industrial MEP, HVAC, and civil engineering platform built on Next.js 16, React 19, Tailwind CSS v4, NextAuth v5, Prisma ORM, and Supabase.

## Common Commands

```bash
# Development & Build
npm run dev               # Start dev server with Turbopack (http://localhost:3000)
npm run lint              # ESLint (must be 0 errors, 0 warnings)
npm run build             # Production build & static page compilation
npm run start             # Run production build locally

# Database (Supabase PostgreSQL via Prisma)
npx prisma generate       # Regenerate @prisma/client types after schema edits
npx prisma db push        # Push schema changes to Supabase PostgreSQL without migration
npx prisma migrate dev    # Create versioned SQL migration
npx prisma studio         # Web GUI at http://localhost:5555
```

## Architectural Axioms

1. **Server Actions ONLY for CRUD**:
   - Absolutely NO REST API route handlers (`app/api/*`) for data ingestion or mutations.
   - All data operations are in `actions/` (`inquiries.ts`, `projects.ts`, `upload.ts`, `security.ts`).
   - The ONLY allowed route in `app/api/` is `app/api/auth/[...nextauth]` for NextAuth v5.
2. **Next.js 16 Proxy Convention**:
   - Route protection and rate limiting use `proxy.ts`, NOT `middleware.ts`.
3. **Async Header/Cookie APIs**:
   - Always `await headers()` and `await cookies()`.
4. **Static Prerendering**:
   - All `[slug]` dynamic routes MUST implement `generateStaticParams()`.
   - Any client component using `useSearchParams()` MUST be enclosed in `<Suspense>`.
5. **No Admin Navigation on Public UI**:
   - Do NOT add links to `/admin` or `/admin/login` on public headers, footers, or landing pages.
6. **Global Feedback System**:
   - Always use `const { showSuccess, showError, showWarning, showConfirm } = useFeedback()` from `@/context/feedback-context`. Do not install toast libraries.
7. **Dual-Mode Store**:
   - `lib/store.ts` connects to Supabase PostgreSQL when `DATABASE_URL` is set, with graceful fallback to an in-memory store if offline.

## Code Style & Conventions

- **Icons**: Use `lucide-react` icons (e.g. `MapPin`, `Mail`, `Wind`, `Gauge`, `Clock`).
- **Internal Links**: Always use `next/link` (`<Link href="...">`), never raw `<a>` tags.
- **Styling**: Tailwind CSS v4 with custom CSS variables (`--navy`, `--amber`, `--mist`, etc.).
- **Typography**: Geist Sans (`font-sans`), Geist Mono (`font-mono`), Instrument/Playfair Serif (`font-serif`).
- **TypeScript**: Strict typing without `any`. Use `unknown` with type guards in `catch` blocks.
