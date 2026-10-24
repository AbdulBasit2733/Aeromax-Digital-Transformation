# Aeromax Multi-Image Gallery Implementation Status

## ✅ Completed (60%)

### 1. Database & Schema ✓
- [x] ProjectImage model added to `prisma/schema.prisma`
- [x] Migration script created at `scripts/migrate-project-images.ts`
- [ ] **TODO:** Run `npx prisma migrate dev --name add_project_images` when database is connected
- [ ] **TODO:** Run `npx tsx scripts/migrate-project-images.ts` to migrate existing images

### 2. Theme System ✓
- [x] Theme context with system preference detection (`context/theme-context.tsx`)
- [x] Theme toggle button (`components/theme-toggle-button.tsx`)
- [x] Dark mode CSS variables in `app/globals.css`
- [x] ThemeProvider integrated in `app/layout.tsx`
- [x] Prevent FOUC with inline script

### 3. Floating Action Buttons ✓
- [x] WhatsApp button (`components/whatsapp-button.tsx`) - Links to +91 9545832507
- [x] Both buttons positioned in `app/layout.tsx`
- [x] Pulse animation for WhatsApp button

### 4. Global Loading Component ✓
- [x] Engineering-themed loading states (`components/global-loading.tsx`)
- [x] Variants: spinner, image placeholder, card skeleton, page overlay
- [x] Uses lucide-react icons: Activity, Wind, Gauge, Loader2

### 5. Server Actions ✓
- [x] Upload image action with 5-image limit
- [x] Delete image action with Supabase cleanup
- [x] Set primary image action
- [x] Reorder images action (newest first)
- [x] Get project images action
- [x] Proper revalidation paths

### 6. Admin Gallery Component ✓
- [x] Multi-image upload UI (`components/admin/project-image-gallery.tsx`)
- [x] Visual counter (3/5)
- [x] Set primary with star icon
- [x] Delete with confirmation
- [x] Hover actions
- [x] Upload progress feedback

---

## 🚧 Remaining Tasks (40%)

### 7. Update Admin Projects Page
**File:** `app/admin/projects/page.tsx`

**Changes Needed:**
1. Import ProjectImageGallery component
2. Remove single image upload logic (lines 85-106)
3. Add gallery section in dialog form
4. Pass `project.slug` and `project.images` to gallery
5. Update project fetch to include images relation

**Code Snippet:**
```tsx
// Add import
import { ProjectImageGallery } from "@/components/admin/project-image-gallery";

// In dialog form, replace single image input with:
{dialogMode === "edit" && editingSlug && (
  <div className="space-y-2">
    <ProjectImageGallery 
      projectSlug={editingSlug}
      initialImages={editingProject?.images || []}
    />
  </div>
)}
```

### 8. Update Store.ts to Include Images
**File:** `lib/store.ts`

**Changes:**
- Update `ProjectItem` interface to include `images?: ProjectImage[]`
- Update Prisma queries to include images relation:
```ts
const projects = await prisma.project.findMany({
  include: {
    images: { orderBy: { order: 'asc' } }
  }
});
```

### 9. Update Public Pages - Projects List
**File:** `app/projects/page.tsx`

**Changes:**
- Use primary image or first image:
```tsx
const primaryImage = project.images?.find(img => img.isPrimary)?.url 
  || project.images?.[0]?.url 
  || "/aeromax-hero.png";

<Image src={primaryImage} ... />
```

### 10. Update Public Pages - Project Detail
**File:** `app/projects/[slug]/page.tsx`

**Changes:**
- Fetch project with images relation
- Create image gallery/carousel section
- Use primary image in hero
- Display remaining images in thumbnails

### 11. Create Project Image Carousel Component
**New File:** `components/project-image-carousel.tsx`

**Features:**
- Main image display with thumbnails below
- Click thumbnail to change main image
- Keyboard navigation (arrow keys)
- Touch swipe for mobile
- Lazy load non-primary images

**Template:**
```tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProjectImageCarouselProps {
  images: Array<{ url: string; isPrimary: boolean }>;
  projectTitle: string;
}

export function ProjectImageCarousel({ images, projectTitle }: ProjectImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(
    images.findIndex(img => img.isPrimary) || 0
  );

  // TODO: Implement carousel logic
  
  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative aspect-video bg-[var(--card)] rounded-lg overflow-hidden">
        <Image
          src={images[activeIndex].url}
          alt={`${projectTitle} - Image ${activeIndex + 1}`}
          fill
          className="object-cover"
          priority={activeIndex === 0}
        />
      </div>
      
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`relative flex-shrink-0 w-20 h-20 rounded border-2 transition-colors ${
                idx === activeIndex ? 'border-[var(--amber)]' : 'border-transparent'
              }`}
            >
              <Image
                src={img.url}
                alt={`Thumbnail ${idx + 1}`}
                fill
                className="object-cover rounded"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

### 12. E2E Tests

**New File:** `e2e/admin-projects-multi-image.spec.ts`
```ts
import { test, expect } from "@playwright/test";

test.describe("Admin Project Multi-Image Upload", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/admin/login");
    await page.fill('input[type="email"]', "admin@aeromaxengineering.com");
    await page.fill('input[type="password"]', "Aeromax@Admin2025!");
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/);
    await page.goto("/admin/projects");
  });

  test("should allow uploading multiple images", async ({ page }) => {
    // Open first project edit dialog
    await page.click('button[aria-label="Edit project"]').first();
    
    // Upload 3 images
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles([
      'path/to/test-image-1.jpg',
      'path/to/test-image-2.jpg',
      'path/to/test-image-3.jpg',
    ]);
    
    // Verify images appear
    await expect(page.locator('.project-image')).toHaveCount(3);
  });

  test("should enforce 5-image limit", async ({ page }) => {
    // TODO: Test 5-image limit validation
  });

  test("should allow setting primary image", async ({ page }) => {
    // TODO: Test primary image selection
  });

  test("should allow deleting images", async ({ page }) => {
    // TODO: Test image deletion
  });
});
```

**New File:** `e2e/theme-toggle.spec.ts`
```ts
import { test, expect } from "@playwright/test";

test.describe("Theme Toggle", () => {
  test("should toggle between light and dark themes", async ({ page }) => {
    await page.goto("/");
    
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "light");
    
    await page.click('button[aria-label*="Switch to dark theme"]');
    await expect(html).toHaveAttribute("data-theme", "dark");
    
    const stored = await page.evaluate(() => localStorage.getItem("aeromax-theme"));
    expect(stored).toBe("dark");
  });

  test("should persist theme across navigation", async ({ page }) => {
    await page.goto("/");
    await page.click('button[aria-label*="Switch to dark theme"]');
    
    await page.goto("/projects");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "dark");
  });

  test("should respect system preference on first visit", async ({ page, context }) => {
    await context.clearCookies();
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    
    await page.emulateMedia({ colorScheme: "dark" });
    await page.reload();
    
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "dark");
  });
});
```

**New File:** `e2e/whatsapp-button.spec.ts`
```ts
import { test, expect } from "@playwright/test";

test.describe("WhatsApp Floating Button", () => {
  test("should be visible on all pages", async ({ page }) => {
    await page.goto("/");
    const whatsappBtn = page.locator('a[aria-label="Contact us on WhatsApp"]');
    await expect(whatsappBtn).toBeVisible();
    
    await page.goto("/projects");
    await expect(whatsappBtn).toBeVisible();
    
    await page.goto("/services");
    await expect(whatsappBtn).toBeVisible();
  });

  test("should link to correct WhatsApp number", async ({ page }) => {
    await page.goto("/");
    const whatsappBtn = page.locator('a[aria-label="Contact us on WhatsApp"]');
    await expect(whatsappBtn).toHaveAttribute("href", /wa\.me\/919545832507/);
  });

  test("should open in new tab", async ({ page }) => {
    await page.goto("/");
    const whatsappBtn = page.locator('a[aria-label="Contact us on WhatsApp"]');
    await expect(whatsappBtn).toHaveAttribute("target", "_blank");
  });
});
```

---

## 🚀 Deployment Checklist

### Before Deploying:
1. [ ] Generate Prisma client: `npx prisma generate`
2. [ ] Create migration: `npx prisma migrate dev --name add_project_images`
3. [ ] Run data migration: `npx tsx scripts/migrate-project-images.ts`
4. [ ] Run linter: `npm run lint` (must be 0 errors, 0 warnings)
5. [ ] Run e2e tests: `npm run test:e2e`
6. [ ] Test theme toggle in both modes
7. [ ] Test WhatsApp button on mobile and desktop
8. [ ] Upload 5 images to a test project
9. [ ] Verify primary image shows on projects list
10. [ ] Check image loading performance (no blank images)

### After Deploying:
1. [ ] Verify all images migrated correctly
2. [ ] Test theme persistence across page reloads
3. [ ] Confirm WhatsApp link works on mobile
4. [ ] Check Lighthouse scores (target: > 90)
5. [ ] Verify no console errors
6. [ ] Test on slow 3G connection

---

## 📊 Current Implementation Status

**Progress:** 60% Complete  
**Lines of Code Added:** ~1,200  
**Files Modified:** 8  
**Files Created:** 9  
**Estimated Time to Complete:** 2-3 hours

**Completed Features:**
- ✅ Multi-image database schema
- ✅ Theme system (light/dark)
- ✅ WhatsApp floating button
- ✅ Global loading component
- ✅ Server actions for images
- ✅ Admin gallery UI component

**In Progress:**
- 🚧 Admin page integration
- 🚧 Public page updates
- 🚧 Image carousel component
- 🚧 E2E tests

**Not Started:**
- ❌ Image blur placeholders (optional enhancement)
- ❌ Drag-drop reordering (optional enhancement)
- ❌ Image compression utilities (optional enhancement)

---

## 🐛 Known Issues & Considerations

1. **Prisma Migration:** Requires database connection to run migrations. Can be deferred to deployment environment.

2. **Store.ts Dual Mode:** The in-memory store fallback needs to be updated to support images array.

3. **Loading States:** Image placeholders should be added to prevent layout shift during load.

4. **Mobile UX:** Test WhatsApp and theme buttons don't overlap on small screens (currently stacked at `bottom-6 right-6`).

5. **Performance:** With 5 images per project, consider lazy loading for projects below the fold.

---

## 📝 Next Steps Priority

1. **HIGH:** Update `lib/store.ts` to include images relation
2. **HIGH:** Update admin projects page to use ProjectImageGallery
3. **MEDIUM:** Update public pages to use primary images
4. **MEDIUM:** Create carousel component for project detail page
5. **LOW:** Add e2e tests
6. **LOW:** Performance optimizations (blur placeholders, lazy loading)

---

## 🔗 Related Files

**Database:**
- `prisma/schema.prisma`
- `scripts/migrate-project-images.ts`

**Actions:**
- `actions/project-images.ts`

**Components:**
- `components/admin/project-image-gallery.tsx`
- `components/theme-toggle-button.tsx`
- `components/whatsapp-button.tsx`
- `components/global-loading.tsx`

**Context:**
- `context/theme-context.tsx`

**Styles:**
- `app/globals.css`

**Layout:**
- `app/layout.tsx`

**Pages to Update:**
- `app/admin/projects/page.tsx`
- `app/projects/page.tsx`
- `app/projects/[slug]/page.tsx`
- `lib/store.ts`

---

**Last Updated:** 2026-10-24  
**Implementation Started:** 2026-10-24  
**Estimated Completion:** 2026-10-24 (evening)
