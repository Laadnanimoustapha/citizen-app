# Design System -- Citizen Complaint Management Platform
## Systeme de Gestion des Reclamations des Citoyens

> **Version**: 1.0.0
> **Status**: Active -- Binding for all contributors (human and AI)
> **Reference Platforms**: Chikaya.ma, Majliss (parlement.ma), RKHASS
> **Framework**: Next.js 15 (App Router) + TypeScript + Tailwind CSS v4

---

## 0. Preamble -- Rules of Engagement

This document is the **single source of truth** for the visual and structural identity of the application. Every component, page, and interaction must conform to the tokens and patterns defined here.

### Anti-Vibe Protocol

- No styling decisions based on "what looks cool"
- Every visual choice must map to a defined token or documented rationale
- If a token does not exist for the value you need, **define it here first**, then use it
- No one-off gradients, shadows, or colors
- No Tailwind default palette (`slate`, `gray`, `neutral`, `blue`, etc.)
- No `rounded-lg + shadow-md + bg-white` generic patterns

### AI Agent Instructions

When building or modifying any component in this application:

1. **Read this file first** before writing any CSS or Tailwind classes
2. **Use only the tokens** defined in Section 1-5
3. **Follow the component patterns** in Section 6
4. **Validate against the checklist** in Section 9 before finalizing
5. **Never invent ad-hoc values** -- extend this system if needed

---

## 1. Color System

### 1.1 Design Philosophy

Colors are derived from **Moroccan institutional identity**:
- The national flag (red `#C1272D`, green `#006233`)
- Moroccan government digital platforms (Chikaya.ma, e-Gov portals)
- Institutional authority balanced with citizen accessibility

Colors serve **semantic roles only**. No decorative color usage.

### 1.2 Core Palette (4 Colors)

| Token               | Hex       | HSL                  | Role                                      |
|----------------------|-----------|----------------------|-------------------------------------------|
| `--color-sovereign`  | `#8B1A1A` | `0 68% 33%`         | Primary institutional authority. Headers, CTAs, sovereign branding. Deep Moroccan red -- not flag-bright, but dignified. |
| `--color-civic`      | `#1B5E3B` | `150 53% 24%`       | Secondary institutional. Success states, verified badges, trust indicators. Deep administrative green. |
| `--color-surface`    | `#FAFAF8` | `60 20% 97%`        | Primary background. Warm off-white, not clinical. Recalls parchment/official document paper. |
| `--color-ink`        | `#1A1A1A` | `0 0% 10%`          | Primary text. Near-black with warmth. High contrast against surface. |

### 1.3 Extended Semantic Tokens

| Token                    | Hex       | Derived From     | Role                                      |
|--------------------------|-----------|------------------|-------------------------------------------|
| `--color-sovereign-light`| `#F2E0E0` | sovereign @ 10%  | Sovereign tinted backgrounds, hover states |
| `--color-sovereign-mid`  | `#A83232` | sovereign @ 70%  | Sovereign interactive states              |
| `--color-civic-light`    | `#E0F0E8` | civic @ 10%      | Success backgrounds, civic-tinted surfaces |
| `--color-civic-mid`      | `#2D7A50` | civic @ 70%      | Civic interactive states                  |
| `--color-muted`          | `#6B6B68` | ink @ 40%        | Secondary text, captions, timestamps      |
| `--color-border`         | `#D4D4D0` | ink @ 15%        | Dividers, input borders, table lines      |
| `--color-surface-raised` | `#FFFFFF` | --               | Cards, modals, elevated surfaces          |
| `--color-surface-sunken` | `#F0F0EC` | surface darker   | Table rows (alt), sidebar backgrounds     |
| `--color-warning`        | `#B8860B` | --               | Warning states. Dark goldenrod -- no bright yellow. |
| `--color-danger`         | `#9B2C2C` | --               | Error states, destructive actions         |
| `--color-info`           | `#2B6CB0` | --               | Informational badges, links               |

### 1.4 Status Colors (Complaint Lifecycle)

| Status      | French           | Arabic          | Token                  | Hex       |
|-------------|------------------|-----------------|------------------------|-----------|
| Open        | Ouverte          | مفتوحة          | `--status-open`        | `#2B6CB0` |
| In Progress | En cours         | قيد المعالجة    | `--status-progress`    | `#B8860B` |
| Resolved    | Traitee          | تمت المعالجة    | `--status-resolved`    | `#1B5E3B` |
| Rejected    | Rejetee          | مرفوضة          | `--status-rejected`    | `#9B2C2C` |

### 1.5 CSS Implementation (Tailwind v4 @theme)

All colors are registered via `@theme inline` in `globals.css`:

```css
@theme inline {
  --color-sovereign: #8B1A1A;
  --color-sovereign-light: #F2E0E0;
  --color-sovereign-mid: #A83232;
  --color-civic: #1B5E3B;
  --color-civic-light: #E0F0E8;
  --color-civic-mid: #2D7A50;
  --color-surface: #FAFAF8;
  --color-surface-raised: #FFFFFF;
  --color-surface-sunken: #F0F0EC;
  --color-ink: #1A1A1A;
  --color-muted: #6B6B68;
  --color-border: #D4D4D0;
  --color-warning: #B8860B;
  --color-danger: #9B2C2C;
  --color-info: #2B6CB0;
  --color-status-open: #2B6CB0;
  --color-status-progress: #B8860B;
  --color-status-resolved: #1B5E3B;
  --color-status-rejected: #9B2C2C;
}
```

Usage in Tailwind classes: `bg-sovereign`, `text-civic`, `border-border`, etc.

---

## 2. Typography

### 2.1 Font Stack

| Role     | Family            | Weight Range | Usage                                  |
|----------|-------------------|--------------|----------------------------------------|
| Primary  | **Inter**         | 400, 500, 600, 700 | All Latin text (French interface)  |
| Arabic   | **Cairo**         | 400, 600, 700 | Arabic text when RTL is active        |
| Mono     | **JetBrains Mono**| 400          | Complaint reference numbers, codes    |

Load via `next/font/google`. No system font fallbacks for display text.

### 2.2 Type Scale (6 sizes only)

| Token     | Size   | Line Height | Weight  | Usage                                  |
|-----------|--------|-------------|---------|----------------------------------------|
| `xs`      | 12px   | 16px        | 400     | Captions, timestamps, helper text      |
| `sm`      | 14px   | 20px        | 400     | Body secondary, table cells            |
| `base`    | 16px   | 24px        | 400     | Body primary, form labels              |
| `lg`      | 18px   | 28px        | 500     | Card titles, section labels            |
| `xl`      | 24px   | 32px        | 600     | Page titles, dashboard headers         |
| `2xl`     | 32px   | 40px        | 700     | Hero headings, landing page only       |

### 2.3 CSS Implementation

```css
@theme inline {
  --font-sans: 'Inter', 'Cairo', sans-serif;
  --font-arabic: 'Cairo', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```

---

## 3. Spacing and Layout

### 3.1 Base Unit: 4px

All spacing uses Tailwind's default scale (multiples of 4px). No arbitrary values.

### 3.2 Container System

| Breakpoint | Min Width | Container Max Width |
|------------|-----------|---------------------|
| Mobile     | 0         | 100%                |
| Tablet     | 640px     | 640px               |
| Desktop    | 1024px    | 1024px              |
| Wide       | 1280px    | 1200px              |

### 3.3 Layout Architecture

```
CITIZEN PORTAL:
+--------------------------------------------------+
|  Header (fixed, h-16)                            |
|  [Emblem] [Nav] [FR/AR toggle] [Login]           |
+--------------------------------------------------+
|  Main Content Area                               |
|  (full width, centered container)                |
+--------------------------------------------------+
|  Footer (institutional, py-8)                    |
|  [Legal] [Contact] [Gov branding]                |
+--------------------------------------------------+

ADMIN PANEL:
+--------------------------------------------------+
|  Header (fixed, h-16)                            |
+------+-------------------------------------------+
|  Side|  Main Content                             |
|  bar |  (scrollable)                             |
|  w-64|                                           |
+------+-------------------------------------------+
```

### 3.4 Page Division & Grid System

All pages must follow a strict, predictable division to maintain institutional order. 

**Standard Grid:** 12-column CSS Grid.
- **Gap:** `gap-4` (16px) or `gap-6` (24px).
- **Forms/Readability:** Forms and long-form text must be constrained (e.g., `max-w-3xl`) to ensure readability. Never stretch text across the full 12 columns.

**Layout Divisions:**

1. **Dashboard / Admin Panel:**
   - **Sidebar:** Fixed width (`w-64`), bordered on the right.
   - **Main Content:** Occupies remaining width (`flex-1`).
   - **Internal Grid:** Stats cards span 1/3 or 1/4 of the width. Main data tables span full width of the main content area.

2. **Citizen Portal (Split Layout - 2/3 & 1/3):**
   - For complex forms or detailed views, divide the container into a primary content area and a secondary contextual area.
   - **Primary Column:** Form or main reading area (`col-span-12 lg:col-span-8`).
   - **Secondary Column:** Helpful instructions, contact info, or related links (`col-span-12 lg:col-span-4`).

---

## 4. Shape and Borders

### 4.1 Border Radius

| Token            | Value | Usage                                |
|------------------|-------|--------------------------------------|
| `--radius-none`  | 0     | Tables, institutional blocks         |
| `--radius-sm`    | 4px   | Inputs, buttons, badges              |
| `--radius-md`    | 8px   | Cards, modals, dropdowns             |
| `--radius-full`  | 9999px| Avatars, status dots, pills          |

### 4.2 Shadows (Restrained)

| Token             | Value                               | Usage                    |
|-------------------|-------------------------------------|--------------------------|
| `--shadow-sm`     | `0 1px 2px rgba(0,0,0,0.06)`       | Cards at rest            |
| `--shadow-md`     | `0 2px 8px rgba(0,0,0,0.08)`       | Cards on hover, dropdowns|
| `--shadow-lg`     | `0 4px 16px rgba(0,0,0,0.10)`      | Modals, overlays         |

### 4.3 CSS Implementation

```css
@theme inline {
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-full: 9999px;
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.06);
  --shadow-md: 0 2px 8px rgba(0,0,0,0.08);
  --shadow-lg: 0 4px 16px rgba(0,0,0,0.10);
}
```

---

## 5. Motion

### 5.1 Transition Tokens

| Token               | Duration | Easing                    | Usage                         |
|----------------------|----------|---------------------------|-------------------------------|
| `--transition-fast`  | 150ms    | `ease-out`                | Button hover, toggle states   |
| `--transition-base`  | 200ms    | `ease-in-out`             | Card hover, dropdown open     |
| `--transition-slow`  | 300ms    | `ease-in-out`             | Modal open/close              |

### 5.2 Rules

- CSS transitions only. No Framer Motion unless modal orchestration demands it.
- No looping animations
- No entrance animations on page load
- Hover effects for interactive elements only
- Skeleton loaders for data-dependent content

---

## 6. Component Patterns

### 6.1 Complaint Status Badge

```tsx
type ComplaintStatus = 'open' | 'progress' | 'resolved' | 'rejected';

const statusConfig: Record<ComplaintStatus, { bg: string; text: string; label: { fr: string; ar: string } }> = {
  open:     { bg: 'bg-status-open/10',     text: 'text-status-open',     label: { fr: 'Ouverte', ar: 'مفتوحة' } },
  progress: { bg: 'bg-status-progress/10', text: 'text-status-progress', label: { fr: 'En cours', ar: 'قيد المعالجة' } },
  resolved: { bg: 'bg-status-resolved/10', text: 'text-status-resolved', label: { fr: 'Traitee', ar: 'تمت المعالجة' } },
  rejected: { bg: 'bg-status-rejected/10', text: 'text-status-rejected', label: { fr: 'Rejetee', ar: 'مرفوضة' } },
};
```

### 6.2 Button Variants

| Variant    | Background          | Text           | Border              | Usage                        |
|------------|---------------------|----------------|---------------------|------------------------------|
| Primary    | `sovereign`         | `white`        | none                | Submit complaint, main CTAs  |
| Secondary  | `transparent`       | `sovereign`    | `sovereign`         | Cancel, secondary actions    |
| Civic      | `civic`             | `white`        | none                | Confirm, approve (admin)     |
| Ghost      | `transparent`       | `ink-muted`    | none                | Tertiary actions, nav links  |
| Danger     | `danger`            | `white`        | none                | Reject, delete (admin)       |

### 6.3 Form Inputs

- Border: `border-border` (1px solid)
- Focus: `ring-2 ring-sovereign/30 border-sovereign`
- Error: `ring-2 ring-danger/30 border-danger`
- Padding: `px-3 py-3`
- Radius: `rounded-sm` (4px)
- Font: `text-base` (16px -- prevents iOS zoom)

### 6.4 Card Pattern

```
+------------------------------------------+
|  [Category Icon]  Category Label         |  <- Header: bg-surface-sunken, px-4, py-3
+------------------------------------------+
|  Content area                            |  <- Body: bg-surface-raised, px-4, py-4
+------------------------------------------+
|  [Status Badge]  [Date]  [Action]        |  <- Footer: border-t border-border, px-4, py-3
+------------------------------------------+

Border: 1px solid var(--color-border)
Radius: rounded-md (8px)
Shadow: shadow-sm (elevate on hover to shadow-md)
```

---

## 7. Iconography

### 7.1 Specifications
- **Icon library**: Lucide React
- **Size tokens**: 16px (inline), 20px (buttons), 24px (navigation), 32px (feature cards)
- **Stroke width**: 1.5px consistent
- **Color**: Inherits from parent text color

### 7.2 Strict Usage Rules
- **No Background Containers:** Icons must stand alone on the page or surface. **DO NOT** place icons inside colored circles, squares, or tinted background shapes. This is a strict anti-vibe rule to maintain a clean institutional look.
- **Purposeful Use:** Icons serve as functional signifiers, not decoration. Do not use icons redundantly.
- **Alignment:** Icons placed next to text must be strictly vertically centered.
- **Spacing:** Maintain a consistent `gap-2` between an icon and its adjacent text label.

---

## 8. Internationalization (i18n)

### 8.1 Language Support

| Language | Code  | Direction | Font Family |
|----------|-------|-----------|-------------|
| French   | `fr`  | LTR       | Inter       |
| Arabic   | `ar`  | RTL       | Cairo       |

### 8.2 RTL Rules

- Use logical properties: `ms-*` / `me-*` not `ml-*` / `mr-*`
- Direction-implying icons must flip in RTL
- Numbers remain LTR

---

## 9. Validation Checklist

Before any component is considered complete:

### Structure
- [ ] Semantic HTML (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`)
- [ ] No `<div>` soup
- [ ] Single `<h1>` per page, sequential heading levels

### Tokens
- [ ] All colors reference system tokens (no hex literals in components)
- [ ] All font sizes from the type scale
- [ ] All spacing uses 4px base
- [ ] Border radius uses defined tokens only

### Accessibility
- [ ] Color contrast >= 4.5:1 normal text, >= 3:1 large text
- [ ] Visible focus states on all interactive elements
- [ ] Click/tap targets >= 44px
- [ ] Status never communicated by color alone

### Anti-Vibe
- [ ] No Tailwind default palette colors
- [ ] No one-off gradients or shadows
- [ ] No decorative animations
- [ ] No inline styles
- [ ] Component scales to 10+ pages

---

## 10. File Structure Convention

```
src/
  app/
    layout.tsx              # Root layout: fonts, metadata, providers
    page.tsx                # Landing / citizen portal
    (citizen)/
      soumettre/page.tsx    # Submit complaint form
      suivre/page.tsx       # Track complaint status
    (admin)/
      layout.tsx            # Admin layout with sidebar
      dashboard/page.tsx    # Statistics dashboard
      reclamations/page.tsx # Complaint management list
      reclamations/[id]/    # Individual complaint detail
    globals.css             # CSS variables, @theme tokens
  components/
    ui/                     # Base UI primitives (Button, Input, Badge, Card)
    layout/                 # Header, Footer, Sidebar, Navigation
    complaint/              # Domain components (ComplaintCard, StatusBadge)
    dashboard/              # Chart wrappers, stat cards
  lib/
    types.ts                # TypeScript interfaces
    constants.ts            # Status configs, nav items
    mock-data.ts            # Prototype mock data
    utils.ts                # Utility functions (cn, formatDate)
```

---

## 11. Moroccan Institutional Identity

### Visual References

- **Chikaya.ma**: Clean, utilitarian. Green header. Card-based services. Constitutional quotes. Government emblem.
- **Parlement.ma**: Heavier sovereign red. Formal typography. Dense information.
- **Pattern**: Moroccan gov platforms favor **clarity over creativity**. Wide containers, visible borders, structured grids. Authority and trust over startup energy.

### Cultural Elements (Permitted)

- Moroccan emblem in header (SVG only)
- Geometric zellige-inspired borders -- subtle dividers only, never backgrounds
- Constitutional/legal quotes as credibility anchors on landing page

### Forbidden

- Moroccan flag as background image
- Calligraphy as decorative filler
- Stock photos of "happy citizens"
- Bright saturated flag colors (use desaturated institutional variants)

---

> **This document governs all design and implementation decisions. No exceptions.**
