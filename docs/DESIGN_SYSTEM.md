# Aeromax Engineering - Design System & UI Specification

This document provides complete guidelines for styling, typography, component standards, and the industrial engineering visual language of Aeromax Engineering.

---

## 1. Color Palette & CSS Variables

Defined in [`app/globals.css`](file:///d:/Abdul%20Basit/Freelance/aeromax/app/globals.css) using Tailwind CSS v4 variables:

### Core Brand Colors
| Token | Hex Value | Role & Usage |
| :--- | :--- | :--- |
| `--navy` | `#1d2339` | Primary corporate navy; headers, footers, dark cards |
| `--deep` | `#131726` | Deep obsidian backdrop; modern CAD hero section, admin background |
| `--amber` | `#d99a36` | Signature engineering gold; primary CTAs, active highlights, badges |
| `--mist` | `#f1f5f9` | Clean architectural off-white; public section backgrounds |
| `--graphite` | `#334155` | Secondary text, borders, structural dividers |
| `--muted` | `#64748b` | Subtitle descriptions, metadata labels |

### Semantic System Tokens
| Semantic Role | Token / Color | Usage |
| :--- | :--- | :--- |
| **Success** | `emerald-500` / `#10b981` | Commissioned status, verified badges, success feedback |
| **Destructive / Error** | `rose-600` / `#e11d48` | System errors, rate-limit warnings, delete confirmation |
| **Warning / Alert** | `amber-500` / `#f59e0b` | Rate-limit warnings, draft project badges |
| **Info / Telemetry** | `blue-400` / `#60a5fa` | Pressure metrics, CAD drawing markers |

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
  - Section Headings: `text-3xl sm:text-5xl font-serif font-normal text-[#1d2339]`
- **Sans (`font-sans`)**: Clear, functional body text with tight geometric clarity.
  - Body Copy: `text-base sm:text-lg text-slate-300 leading-relaxed`
  - Form Labels: `text-xs font-semibold uppercase tracking-wider text-slate-700`
- **Monospace (`font-mono`)**: Technical data, drawing numbers, and operational telemetry.
  - Blueprint Markers: `text-[10px] font-mono tracking-widest text-slate-500`
  - Engineering KPIs: `text-2xl sm:text-3xl font-serif text-[#d99a36]`

---

## 3. Industrial CAD Visual Language

To set Aeromax apart from generic corporate sites, sections incorporate technical blueprint accents:

1. **CAD Coordinate Grid**:
   ```css
   background-image:
     linear-gradient(rgba(217, 154, 54, 0.25) 1px, transparent 1px),
     linear-gradient(90deg, rgba(217, 154, 54, 0.25) 1px, transparent 1px),
     linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
     linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
   background-size: 96px 96px, 96px 96px, 24px 24px, 24px 24px;
   ```
2. **Architectural Corner Brackets**:
   ```tsx
   <div className="absolute -top-3 -left-3 w-6 h-6 border-t-2 border-l-2 border-[#d99a36] z-20 pointer-events-none" />
   <div className="absolute -top-3 -right-3 w-6 h-6 border-t-2 border-r-2 border-[#d99a36] z-20 pointer-events-none" />
   ```
3. **Pulsing Telemetry Status Pill**:
   ```tsx
   <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#1e253d] border border-slate-700/80">
     <span className="relative flex h-2 w-2">
       <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
       <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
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
- `variant="default"`: Dark navy background (`bg-[#1d2339] text-white`).
- `variant="amber"`: Signature gold background (`bg-[#d99a36] text-[#131726] hover:bg-[#e5a947]`).
- `variant="destructive"`: Error action (`bg-rose-600 text-white`).
- `variant="outline"`: Transparent with border (`border border-slate-700 text-white`).

### 2. Badge (`components/ui/badge.tsx`)
- `variant="default"`: Primary navy badge.
- `variant="amber"`: Gold warning or in-review status badge.
- `variant="success"`: Green commissioned or verified badge.
- `variant="destructive"`: Crimson error or rejected badge.

### 3. Dialog (`components/ui/dialog.tsx`)
Accessible `@radix-ui/react-dialog` implementation styled with Tailwind v4:
- Backdrop with high-performance blur (`backdrop-blur-sm bg-black/80`).
- Framed in dark slate container (`bg-[#1a2035] border border-slate-700`).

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
