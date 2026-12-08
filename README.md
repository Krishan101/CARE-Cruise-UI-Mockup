# CARE Cruise UI mockup

**Live demo: [krishan101.github.io/CARE-Cruise-UI-Mockup](https://krishan101.github.io/CARE-Cruise-UI-Mockup/)**

A high-fidelity, interactive UI mockup of the **CARE (Cruise Anytime Recreation Excellence)** booking system, built in React 19 and Tailwind CSS v4 so a developer can lift components straight into the real app.

It covers the public marketing site, login, three staff role areas (admin, trip planning, booking desk) and the passenger self-service portal, all running on mock data shaped exactly like the Part 1 `AK_` database schema.

> **Status:** complete on demo data. Phases 0 to 10 approved; Phase 11 (packaging) delivered for final review. The only open item is swapping in the real Part 1 sample rows when the SQL file arrives (Phase 2). Progress is tracked in [docs/checklist.md](docs/checklist.md).

**Start here:** the [screen index](https://krishan101.github.io/CARE-Cruise-UI-Mockup/screen-index.html) shows every screen with the account to sign in as.

## Open it

- **Live:** https://krishan101.github.io/CARE-Cruise-UI-Mockup/ (GitHub Pages, served from `docs/index.html`)
- **No install:** open [`dist/index.html`](dist/index.html) in Chrome, Edge or Safari. Fonts and code are inlined, so it works straight from disk; keep the `media/` folder next to it for the landing video and photos.
- **Develop:**
  ```bash
  npm install
  npm run dev        # local dev server
  npm run build      # rebuilds dist/index.html and publishes it to docs/index.html for GitHub Pages
  npm run contrast   # re-runs the 32 color contrast checks
  ```

## What’s in it

| Area | Status | Where |
|---|---|---|
| Design tokens (color, type, space, radius, motion) | Done | `src/design-system/tokens.css` |
| Logo (Cradle) and icons | Done | `brand/logo/` |
| Base controls (buttons, fields, selects, tables, drawers, dialogs, menus, toasts) | Done | `src/components/ui/` |
| CARE components (route line, deck map, itinerary, bed meter, stats, states) | Done | `src/components/domain/` |
| Living style guide | Done | `#/design-system` |
| Provisional data, derived values, business rules | Done (real sample data pending) | `src/mock/`, `src/lib/` |
| Landing page (video hero, pinned voyage scroll, stateroom rail, deck plan boarding pass, venue cards, agent form) | Done | `#/` |
| Sign in, forgot password, forced password change | Done | `#/login`, `#/set-password` |
| Staff shell (role-filtered sidebar, command menu, account menu) and passenger portal shell | Done | `#/staff`, `#/portal` |
| 403 and 404 pages | Done | try `#/staff/ships` as Bookings only |
| Admin console: dashboard, staff accounts, passenger logins, 4 catalogs, ships and ship builder | Done | sign in as `maya.brooks` |
| Trip planner: trips, itinerary editor, cabin pricing, trip cancellation | Done | `#/staff/trips`, `#/staff/pricing` |
| Booking desk: dashboard, passengers, 9-step booking wizard, group workspace, check-in, statement | Done | sign in as `priya.raman`, `#/staff/bookings/new` |
| Passenger portal: my voyage with trip switcher, cabin, packages and dining, entertainment, statement, profile | Done | sign in as `anika.patel@example.com` |

## Routes, roles and demo accounts

| Route | Screen |
|---|---|
| `#/` | Landing page |
| `#/login` | Sign in (demo accounts listed under the form) |
| `#/set-password` | Forced password change on first sign-in |
| `#/design-system` | Living style guide |
| `#/staff/...` | Staff app: one shell, sidebar filtered by role |
| `#/staff/bookings/new` | New booking wizard |
| `#/staff/groups/1` | Group workspace (Patel family) |
| `#/portal/...` | Passenger portal |

| Account | Role | What it shows |
|---|---|---|
| `maya.brooks` | Admin | Admin dashboard, accounts, catalogs, ships, plus every trip and booking screen |
| `daniel.ortiz` | Trips and bookings | Trips, itinerary editor, cabin pricing, plus booking screens |
| `priya.raman` | Bookings only | Booking dashboard, passengers, new booking, groups, check-in |
| `anika.patel@example.com` | Passenger | Portal, with two voyages (trip switcher in the header) |
| `hana.nguyen@example.com` | Passenger | Portal on the Alaska voyage |

Demo password is `care2027`. Accounts that must change password use their initial one: `chidi.okafor@example.com` (passenger, date of birth `14021992`) and `sam.whitfield` (staff, `Temp-2026`). `jon.amari` is turned off to show that error. Once signed in, the dashed **Mockup: view as** control in the top bar switches between Admin, Trips and bookings, Bookings only and Passenger without signing out.

## Design in one paragraph

Composed, exact, quietly warm. The world is the chart room and the deck plan: cool harbor neutrals, deep navy, and brass used only as a signal on the landing page and portal. Staff screens stay quiet and dense; the richness goes into two moments, the **route line** (every voyage plotted like a course on a sea chart) and the **deck map** (a plan view of the ship with cabins colored by price). Castoro for headlines, Hanken Grotesk for the interface, JetBrains Mono for cabin numbers. Full reasoning in [docs/direction.md](docs/direction.md), exact rules in [docs/design.md](docs/design.md).

## Docs

| File | What's in it |
|---|---|
| [docs/plan.md](docs/plan.md) | Scope, locked decisions, screen list, flows, cancellation rules, DB columns the UI assumes |
| [docs/direction.md](docs/direction.md) | Creative brief: character, world, signature, voice, imagery, motion, logo |
| [docs/design.md](docs/design.md) | The locked design system: tokens, components, patterns, screen rules, accessibility, library choices |
| [docs/checklist.md](docs/checklist.md) | Phase-by-phase build plan and progress |
| [docs/screen-index.html](docs/screen-index.html) | Thumbnail of every screen, with its route and the account to sign in as ([live](https://krishan101.github.io/CARE-Cruise-UI-Mockup/screen-index.html)) |
| [docs/db-assumptions.md](docs/db-assumptions.md) | Columns to add to the database, the booking key issue, rules to enforce, derived values, accounts and roles |
| [docs/index.html](docs/index.html) | The live mockup served by GitHub Pages (a copy of `dist/index.html`, written by `npm run build`) |
| [docs/phase1-review.html](docs/phase1-review.html) | Phase 1 review sheet: palette, contrast results, type pairings, logo concepts |
| [brand/logo/README.md](brand/logo/README.md) | Logo files and usage rules |

## Project layout

```
src/
  design-system/   tokens.css (Tailwind @theme), motion.css
  components/ui/   Radix-based controls, adapted from shadcn/ui (MIT)
  components/domain/  logo, route line, deck map, itinerary, bed meter, stats, states
  mock/            types.ts (AK_ schema) and data.ts (provisional rows)
  lib/             derive.ts (computed values), rules.ts (business rules, permissions), format.ts
  app/             router, mock session, nav config, guards, staff and portal shells
  components/marketing/  landing-only pieces: reveal, focus reveal, expanded cards, flick cards, boarding folder, send hello, section index, media paths
  pages/public/    landing, login, set password
  pages/staff/admin/    admin dashboard, staff accounts, passenger logins, catalogs, ships
  pages/staff/planner/  trips, trip editor, cabin pricing
  pages/staff/booking/  booking dashboard, passengers, groups, check-in, new booking wizard, group workspace
  components/booking/   cabin picker, occupancy board, package matrix, reservation form, statement, passenger drawer
  pages/portal/    my voyage, cabin, packages and dining, entertainment, statement, profile
  pages/system/    style guide, 403, 404, placeholders
brand/logo/        outlined SVG logos, favicons, app icons
docs/              plan, direction, design, checklist, db assumptions, screen index, live copy for GitHub Pages
dist/              single-file build
public/media/      hero video and landing photos (copied next to index.html on build)
scripts/           contrast checker, GitHub Pages publisher
```

## Business rules implemented

From the handoff, section 7, in `src/lib/rules.ts`: one group per passenger per trip, beds for guests aged 5+, no overlapping trips on a ship, cabins belong to the trip's ship, ship structure locks once it has a trip, package age limits at trip start (5+, bar 21+), occupants must be group members, location price order guidance, itinerary time order, and role permissions. Derived values (age, trip start and end port, nights, group statement and balance) are in `src/lib/derive.ts`, never stored.

## Data

`src/mock/data.ts` is **provisional**: written from the handoff while the Part 1 sample SQL (`AK_Project_Part1_data_mysql.sql`, 771 rows) is pending. When it arrives, only that file changes. Columns the UI assumes but the Part 1 schema does not have yet (trip status, cancellation, check-in, refunds) are listed with suggested types in [docs/db-assumptions.md](docs/db-assumptions.md).

## Credits

Practices adapted from Hallmark (Nutlope), unslop (Damir Sokolovsky, CC BY 4.0), Astryx (Meta) and 21st MCP. Components adapted from shadcn/ui and Origin UI (MIT). Motion by Motion (MIT). Landing components adapted from Thinking Gods prompts. Hero footage: aerial cruise ship clip by Andre Palitot on Pexels, edited to remove the ship’s branding. Stateroom and venue photos generated with Gemini.
