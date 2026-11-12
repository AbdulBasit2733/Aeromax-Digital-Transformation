# Aeromax Engineering - Design System & UI Specification

This document provides complete guidelines for styling, typography, component standards, and the industrial engineering visual language of Aeromax Engineering.

---

## 1. Color Palette & 60-30-10 Architecture

Defined in [`app/globals.css`](file:///d:/Abdul%20Basit/Freelance/aeromax/app/globals.css) using Tailwind CSS v4 `@theme inline` variables. Aeromax uses an intentional **60-30-10 architectural color hierarchy** to balance light editorial readability with deep CAD engineering contrast:

### 60-30-10 Color Hierarchy
| Ratio | Token | CSS Variable | Hex Value | Role & Semantic Classes |
| :--- | :--- | :--- | :--- | :--- |
| **60% Dominant Base** | Canvas / Background | `--background`, `--off` | `#FFF7F3` | Warm Alabaster Peach canvas: `bg-background`, `bg-off`, `text-foreground` |
| | Surface Card | `--card` | `#FFFFFF` | Elevated cards on light sections: `bg-card`, `border-border` (`#EBD2C5`) |
| | Mist Surface | `--mist`, `--secondary` | `#F8EDE6` | Alternating section bands: `bg-mist`, `bg-secondary` |
| **30% Structural Contrast** | Primary Midnight Plum | `--navy` | `#210D35` | Deep Plum headers, hero section, public dark cards: `bg-navy`, `text-navy` |
| | Deep Obsidian Floor | `--deep` | `#180827` | Deepest section base, footer, CAD canvas: `bg-deep`, `border-deep` |
| | Dark Surface Card | `--plum-card` | `#2D1347` | Elevated card in dark plum sections: `bg-plum-card`, `border-plum-border` |
| | Structural Dark Border | `--plum-border` | `#431C6B` | High-precision dividers in dark sections: `border-plum-border` |
| | Interactive Dark Hover | `--plum-hover` | `#361756` | Hover state for dark rows/cards: `hover:bg-plum-hover` |
| **10% Accent & Focus** | Electric Amethyst | `--accent` | `#D0ADFF` | High-visibility focus, icons, badges: `text-accent`, `bg-accent`, `border-accent` |
| | Accent Hover | `--accent-hover` | `#DECAFF` | Hover state for accent buttons: `hover:bg-accent-hover`, `hover:text-accent-hover` |
| | Calibrated Text Link | `--accent-accessible` | `#7A32E8` | High-contrast text & links on `#FFF7F3` (**8.1:1 WCAG AAA**): `text-accent-accessible` |

> [!IMPORTANT]
> **Strict Coding Rule**: Always use semantic Tailwind utility classes mapped to CSS variables (e.g. `bg-navy`, `text-navy`, `bg-deep`, `bg-background`, `text-accent`, `bg-plum-card`, `border-plum-border`, `text-accent-accessible`). **Never** write arbitrary bracketed hex utilities (e.g. `text-[#D0ADFF]` or `bg-[#210D35]`).

### Semantic System Tokens
| Semantic Role | Token / Color | Usage |
| :--- | :--- | :--- |
| **Success** | `emerald-500` / `#10b981` | Commissioned status, verified badges, success feedback |
| **Destructive / Error** | `rose-600` / `#e11d48` | System errors, rate-limit warnings, delete confirmation |
| **Warning / Alert** | `amber-500` / `#f59e0b` | Rate-limit warnings, draft project badges |
| **Info / Telemetry** | `blue-400` / `#60a5fa` | Pressure metrics, CAD drawing markers |
| **Focus Ring** | `var(--ring)` / `#D0ADFF` | Accessible keyboard focus rings: `focus:ring-ring` |

---

## 2. Typography Hierarchy

Aeromax uses a three-tier typographic architecture designed to reflect precision engineering:

```mermaid
graph LR
    GeistSans["Geist Sans (font-sans)"] --> BodyText["Body Copy, Form Inputs, Buttons"]
    Playfair["Playfair / Serif (font-serif)"] --> Headlines["Hero Titles, Section Headings, KPI Metrics"]
    GeistMono["Geist Mono (font-mono)"] --> Telemetry["CAD Coordinates, PSI Ratings, IDs, Timestamps"]
```

- **Serif (`font-serif`)**: Expresses architectural permanence and confidence.
  - Hero Headline: `text-4xl sm:text-6xl xl:text-7xl font-serif font-normal leading-[1.08]`
  - Section Headings: `text-3xl sm:text-5xl font-serif font-normal text-navy`
- **Sans (`font-sans`)**: Clear, functional body text with tight geometric clarity.
  - Body Copy: `text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed`
  - Form Labels: `text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300`
- **Monospace (`font-mono`)**: Technical data, drawing numbers, and operational telemetry.
  - Blueprint Markers: `text-[10px] font-mono tracking-widest text-slate-500`
  - Engineering KPIs: `text-2xl sm:text-3xl font-serif text-accent`

---

## 3. Industrial CAD Visual Language

To set Aeromax apart from generic corporate sites, sections incorporate technical blueprint accents:

1. **CAD Coordinate Grid**:
   ```css
   background-image:
     linear-gradient(rgba(208, 173, 255, 0.25) 1px, transparent 1px),
     linear-gradient(90deg, rgba(208, 173, 255, 0.25) 1px, transparent 1px),
     linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
     linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
   background-size: 96px 96px, 96px 96px, 24px 24px, 24px 24px;
   ```
2. **Architectural Corner Brackets**:
   ```tsx
   <div className="absolute -top-3 -left-3 w-6 h-6 border-t-2 border-l-2 border-accent z-20 pointer-events-none" />
   <div className="absolute -top-3 -right-3 w-6 h-6 border-t-2 border-r-2 border-accent z-20 pointer-events-none" />
   ```
3. **Pulsing Telemetry Status Pill**:
   ```tsx
   <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-plum-card border border-plum-border">
     <span className="relative flex h-2 w-2">
       <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
       <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
     </span>
     <span className="text-[11px] font-mono font-semibold tracking-wider text-slate-300 uppercase">
       CERTIFIED MEP & HVAC ENGINEERING
     </span>
   </div>
   ```

---

## 4. Shadcn UI Component Standards

### 1. Button (`components/ui/button.tsx`)
Accessible button supporting Radix `Slot` (`asChild`):
- `variant="default"`: Dark midnight plum background (`bg-navy text-white hover:bg-plum-hover`).
- `variant="amber"`: Luminous amethyst background (`bg-accent text-navy hover:bg-accent-hover font-bold shadow-md`).
- `variant="destructive"`: Error action (`bg-destructive text-destructive-foreground`).
- `variant="outline"`: Transparent with border (`border border-border text-foreground dark:border-plum-border dark:text-white`).
- `variant="link"`: Text action (`text-accent-accessible hover:underline`).

### 2. Badge (`components/ui/badge.tsx`)
- `variant="default"`: Primary plum badge (`bg-navy text-white`).
- `variant="amber"`: Amethyst focus badge (`border-accent/50 bg-accent/15 text-accent-accessible dark:text-accent font-semibold`).
- `variant="success"`: Green commissioned or verified badge.
- `variant="destructive"`: Crimson error or rejected badge.

### 3. Dialog (`components/ui/dialog.tsx`)
Accessible `@radix-ui/react-dialog` implementation styled with Tailwind v4:
- Backdrop with high-performance blur (`backdrop-blur-sm bg-black/80`).
- Framed in dark obsidian plum container (`bg-plum-card border border-plum-border`).

---

## 5. Global Feedback Dialog System (`useFeedback`)

Exported from [`context/feedback-context.tsx`](file:///d:/Abdul%20Basit/Freelance/aeromax/context/feedback-context.tsx):

```typescript
import { useFeedback } from "@/context/feedback-context";

export function ExampleComponent() {
  const { showSuccess, showError, showWarning, showConfirm } = useFeedback();

  // 1. Success Notification
  showSuccess({
    title: "Project Published",
    message: "The new engineering installation is now live on the public showcase.",
  });

  // 2. Error Notification with Debug Accordion
  showError({
    title: "Submission Error",
    message: "Failed to transmit consultation specifications.",
    details: "Network error: Connection timeout after 5000ms",
  });

  // 3. Confirmation Dialog with Action Callbacks
  showConfirm({
    title: "Confirm Status Change",
    message: "Are you sure you want to mark this client inquiry as ARCHIVED?",
    confirmText: "Archive Lead",
    onConfirm: async () => {
      await updateInquiryStatusAction(id, "archived");
    },
  });
}
```
