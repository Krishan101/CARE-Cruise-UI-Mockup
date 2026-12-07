# CARE Cruise UI mockup

React 19 + Tailwind v4 mockup of the CARE Cruise booking system. Read `design.md` and `direction.md` first.

## Open it
- **No install:** open `dist/index.html` in Chrome, Edge or Safari. Everything (fonts included) is inlined.
- **Develop:** `npm install`, then `npm run dev`. Build with `npm run build`.

## Where things are
| Path | What |
|---|---|
| `src/design-system/tokens.css` | All tokens (Tailwind `@theme`). The only place colors, fonts, radii and shadows are defined. |
| `src/components/ui` | Base controls (Radix + tokens), adapted from shadcn/ui (MIT). |
| `src/components/domain` | CARE pieces: logo, route line, deck map, itinerary, bed meter, stats, states. |
| `src/mock` | Provisional data shaped like the `AK_` schema. Will be replaced by the Part 1 sample data. |
| `src/lib/derive.ts` | Computed values: age, trip ports and nights, group statement. |
| `src/lib/rules.ts` | Business rules from the handoff, section 7, and role permissions. |
| `brand/logo` | Outlined logo files and usage rules. |

## Routes (hash based)
- `#/design-system`: living style guide. Screens are added phase by phase (see `checklist.md`).
