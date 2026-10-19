# AI Agent Guidelines - Aeromax Engineering

This document is a specialized playbook for autonomous AI coding agents (Antigravity, Cursor, Claude, Copilot, Windsurf, Aider) contributing to this codebase.

---

## 1. Core Operating Principles

1. **Server Actions ONLY for CRUD**:
   - Never create custom REST API route handlers (`app/api/*`).
   - Define data operations in `actions/` with the standard `ActionResult<T>` interface.
   - Use `revalidatePath()` to invalidate relevant pages after mutations.
2. **Preserve Next.js 16 Rules**:
   - Do NOT touch or remove the `<!-- BEGIN:nextjs-agent-rules -->` block in `AGENTS.md`.
   - Never create `middleware.ts`. All proxy logic belongs in `proxy.ts`.
   - Await `headers()` and `cookies()`.
3. **Keep Public Pages Free of Admin Links**:
   - Do NOT add links or buttons pointing to `/admin` or `/admin/login` on the public landing page, header, or footer.
4. **Always Use `useFeedback()` for Dialogs**:
   - For all alerts, errors, confirmations, and success popups, consume `useFeedback()` from `@/context/feedback-context`.
5. **Maintain Documentation Integrity**:
   - Preserve unrelated comments, docstrings, and license headers.

---

## 2. Recipe: Adding a New Server Action

When adding a new data mutation or query:

1. Open or create the appropriate file in `actions/` (e.g. `actions/services.ts` or `actions/projects.ts`).
2. Add `"use server";` at the top of the file.
3. Import `ActionResult` from `actions/inquiries.ts`:
   ```typescript
   import { ActionResult } from "@/actions/inquiries";
   import { revalidatePath } from "next/cache";
   import { store } from "@/lib/store";
   ```
4. Define the input interface and action function:
   ```typescript
   export async function myAction(input: MyInput): Promise<ActionResult<MyOutput>> {
     try {
       // 1. Validation
       if (!input.name) return { success: false, error: "Name is required" };

       // 2. Perform mutation via store or prisma
       const data = store.addSomething(input);

       // 3. Revalidate affected paths
       revalidatePath("/projects");

       return { success: true, data };
     } catch (err: unknown) {
       return {
         success: false,
         error: err instanceof Error ? err.message : "Action failed",
       };
     }
   }
   ```
5. Consume in your Client Component:
   ```typescript
   const res = await myAction(data);
   if (!res.success) {
     showError({ title: "Failed", message: res.error || "Action failed." });
   } else {
     showSuccess({ title: "Success", message: "Saved successfully!" });
   }
   ```

---

## 3. Recipe: Adding a New Route / Page

1. Create the page folder inside `app/`: e.g. `app/capabilities/[slug]/page.tsx`.
2. If dynamic (`[slug]`):
   - You **MUST** implement `generateStaticParams()` to satisfy Next.js 16 cache component requirements:
     ```typescript
     export function generateStaticParams() {
       return [{ slug: "item-1" }, { slug: "item-2" }];
     }
     ```
3. If using `useSearchParams()` in a Client Component:
   - Wrap the client component in `<Suspense fallback={...}>`.
4. Avoid `new Date()` inside static render trees; use fixed years (`2025`) or move into `useEffect`.

---

## 4. Recipe: Updating the Database Schema

1. Edit [`prisma/schema.prisma`](file:///d:/Abdul%20Basit/Freelance/aeromax/prisma/schema.prisma).
2. Run `npx prisma generate` to update the TypeScript definitions.
3. Run `npx prisma db push` to synchronize changes directly to Supabase PostgreSQL.
4. Update `lib/store.ts` to support both live PostgreSQL querying and in-memory fallback.
5. Document the new model in [`docs/DATABASE_AND_PRISMA.md`](file:///d:/Abdul%20Basit/Freelance/aeromax/docs/DATABASE_AND_PRISMA.md).

---

## 5. Pre-Completion Verification Checklist

Before finishing any task, run these two commands:

```bash
# 1. Verify ESLint (must be 0 errors, 0 warnings)
npm run lint

# 2. Verify Next.js 16 production build & static prerendering
npm run build
```

If any errors occur, resolve them immediately before responding to the user.
