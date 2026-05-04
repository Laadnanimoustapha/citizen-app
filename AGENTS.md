# AI Agent Instructions

Read `DESIGN_SYSTEM.md` before making any changes.

All colors, typography, spacing, and component patterns are defined there.
No Tailwind defaults. No inline styles. No arbitrary values.

## Tech Stack
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS v4 (CSS-first config via `@theme inline` in `globals.css`)
- Lucide React (icons)

## Key Files
- `DESIGN_SYSTEM.md` -- Full design specification (binding)
- `src/app/globals.css` -- Design tokens and component abstractions
- `src/lib/types.ts` -- TypeScript interfaces
- `src/lib/constants.ts` -- Status configs, nav items, regions
- `src/lib/mock-data.ts` -- Prototype mock data
- `src/lib/utils.ts` -- Utility functions

## Rules
- Semantic HTML only (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`)
- No `<div>` soup
- All colors from the design system tokens (no hex in components)
- Components go in `src/components/{ui,layout,complaint,dashboard}/`
- Server Components by default, `"use client"` only when interaction required
