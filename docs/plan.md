# CARE Cruise UI Mockup: Plan

**Status:** Approved 7 Dec 2026 and built (Phases 0 to 11, see `checklist.md`). Where this plan and `design.md` differ, `design.md` describes what was built.
**Inputs:** `CARE_Part2_Handoff.md`, `ak_project_part1.pdf` (schema, DDL, assumptions).
**Companion docs:** `direction.md` (creative brief), `design.md` (locked system), `checklist.md` (phases).
**Pending inputs:** sample data SQL (`AK_Project_Part1_data_mysql.sql`); the mockup runs on provisional data until it arrives.

---

## 1. Goal

A high-fidelity, interactive UI mockup of the full CARE web app that a developer can lift directly into a React + Tailwind build. It covers the public marketing site, login, three staff role areas, and the passenger portal, all wired to mock data that mirrors the `AK_` schema.

Quality bar: industry-grade, current-trend product design (personal portfolio piece, not graded).

---

## 2. Decisions locked

| Topic | Decision |
|---|---|
| Stack | React + Tailwind (Vite). Mock data layer only, no backend. |
| Deliverable | Zip containing (a) the source project (components, tokens, mock data) and (b) a prebuilt static bundle that opens in a browser with no install. |
| Interactivity | Real interactivity on key flows (booking wizard, occupancy assignment, pricing, itinerary editor). Other screens clickable with realistic states. |
| Viewport | Desktop only. Target 1280 to 1920 px wide, fluid within that range. No mobile layouts. |
| Theme | Light mode only. |
| Direction | Nautical luxury (navy, brass, ivory, serif display) for landing and passenger portal. Calmer, denser variant for staff screens. |
| Motion | Expressive on landing page. Subtle inside the app. Respects `prefers-reduced-motion`. |
| Logo | New horizontal logo: cruise ship icon combined with a "care" motif (e.g. heart or wave formed in the hull/bow line), plus "CARE Cruise" wordmark. |
| Landing | Full marketing page. Booking CTA is "Contact us / Speak to an agent" (no self-booking). |
| Dashboards | Operations only. No revenue, salary or cost figures anywhere. |
| Cabin selection | Visual deck map (grid by deck, colored by location and status). The table view toggle was not built: the deck map is fully keyboard operable and booked cabins also appear in tables. |
| Entertainment fee | Defaults to `AK_ENTERTAINMENT.FEE_USD`; staff can override at check-in. |
| Passenger self-booking | No. Portal is read-mostly. |
| Statement | Printable statement page (print CSS). |
| Username | Login username is separate from email in the UI (passenger can change email without changing username). DB change handled later. |
| Cancellation | Included as statuses with industry-standard behavior (see section 7). |
| Check-in | Included in UI. Assumes columns will be added later (see section 8). |
| Trip dates | Derived from segments; trip status shown in UI, column to be added later. |

**Resolved:** Gap 5 ("keep cancelled") and Q12 ("cancellation [skip]") conflicted; cancellation was included as soft statuses, per gap 5.

---

## 3. Information architecture

### 3.1 Public
- **Landing page** (`/`), as built: video hero with the next departure, the route (pinned voyage scroll), upcoming voyages, staterooms, pick a cabin on the deck plan, between ports (venues, dining and entertainment), packages, talk to an agent (form, port marquee, footer).
- **Login** (`/login`): single form, staff and passengers, role routed after login.
- **Forced password change** (`/set-password`): first login when `MUST_CHANGE_PASSWORD = 'T'`.
- **Forgot password** (contact admin message; no email flow in schema).

### 3.2 App shell (all logged-in users)
- Left sidebar, items filtered by role. Top bar with global search (staff), account menu, change password.
- Role switcher (mockup only, floating dev control) to preview every role without logging out.

### 3.3 Admin (ADMIN)
- **Dashboard**: fleet status, ships locked vs editable, staff account counts, recent account activity.
- **Staff accounts**: list, create, edit permission level, activate/deactivate, reset password.
- **Passenger accounts**: provision login for a passenger (username, DOB-derived initial password, forced reset).
- **Catalogs**: Ports, Stateroom types, Entertainment, Packages. Each is a table + side drawer form.
- **Ships**: list with lock badge.
- **Ship builder**: tabs for Cabins (deck map editor), Entertainment units, Restaurants. "Start from default layout" action. Locked banner and read-only state when ship has a trip.

### 3.4 Trip planner (ADMIN, TRIPS_AND_BOOKINGS)
- **Trips list**: derived start/end port, dates, nights, status, % cabins priced, % booked.
- **Trip editor**: ship picker, itinerary timeline editor (add/reorder port calls, arrival/departure pickers), live derived summary, ship-overlap validation.
- **Cabin pricing**: deck map, bulk price by location or type, per-cabin override, surcharge field, location-order warning (`FORWARD < AFTER < LEFT < RIGHT`).

### 3.5 Booking desk (all staff roles)
- **Dashboard**: departures in next 30 days, occupancy % per trip, groups with outstanding balance, today's bookings, pending check-ins.
- **Passengers**: search by email or phone, duplicate match card, create/edit passenger.
- **New booking wizard**: Trip, Lead passenger, Group and members, Cabins (deck map), Occupancy, Packages, Entertainment, Payment, Review.
- **Group workspace** (tabs): Overview, Members, Cabins and occupancy, Packages, Entertainment, Payments, Statement, Activity.
- **Check-in**: per reservation, mark guests checked in, fee prefilled from catalog with override.
- **Statement**: printable, line items per section 8 of handoff.

### 3.6 Passenger portal (PASSENGER)
- **My voyage** (home): countdown, trip switcher if multiple trips, ship, itinerary timeline.
- **My cabin**: cabin details, deck, location, cabin mates.
- **Packages and access**: purchased packages shown as venue access cards (which restaurants and bars they unlock), ship restaurant directory with hours.
- **Entertainment**: reservations and who is included.
- **Payments and statement**: history, balance, printable statement.
- **Profile**: contact details (email change warning), change password.

### 3.7 System states (built as reusable patterns)
403 permission denied, 404, empty states per list, loading skeletons, structure-locked banner, validation error summaries, success/error toasts, destructive confirm dialogs, cancellation dialogs with reason.

---

## 4. Key interactive flows (real logic in mockup)

| Flow | Interactive behavior | Rules surfaced (handoff §7) |
|---|---|---|
| Passenger lookup | Type email/phone, instant match or "create new" | Email/phone unique, no duplicates |
| Group members | Add/remove members, set lead | One group per passenger per trip (#1) |
| Cabin booking | Click cabins on deck map, running total | Cabin belongs to trip's ship (#4), already-booked disabled |
| Occupancy | Drag members into cabins, bed meter per cabin, under-5 shown as "no bed" | Beds limit for 5+ (#2), occupant must be group member (#7) |
| Packages | Toggle per guest, ineligible guests disabled with age tooltip | Age 5+, bar 21+ at trip start (#6) |
| Itinerary editor | Add/reorder segments, live start/end/nights | Arrival before departure, ship overlap (#3) |
| Cabin pricing | Bulk set by location, live warning | Ascending location order (#8) |
| Ship builder | Edit cabins/units/restaurants, locked state | Structure lock (#5) |
| Role gating | Role switcher hides/disables actions | Permissions (#9) |
| Statement | Totals recompute as items change | Derived balance formula (§8) |

---

## 5. Design system

> **Superseded.** `design.md` (values and rules) and `direction.md` (reasoning) now own this section and section 6. Where they differ from the draft below, they win. Kept here only as history.

### Original draft

### 5.1 Color (draft tokens)
| Token | Use | Draft value |
|---|---|---|
| `navy-900` | Primary brand, headings, sidebar | `#0B1F3A` |
| `navy-700` | Primary actions | `#163A63` |
| `brass-500` | Accent, highlights, luxury moments | `#B08D57` |
| `ivory-50` | Marketing/portal background | `#F8F5EE` |
| `sea-500` | Secondary accent, links, info | `#2E7D8C` |
| `slate-*` | Staff UI neutrals (calmer variant) | Tailwind slate scale |
| Location colors | FORWARD, AFTER, LEFT, RIGHT on deck map | 4-step sequential ramp (encodes price order) |
| Semantic | success, warning, danger, info | Tuned to AA contrast |

Staff screens: mostly white and slate with navy/brass used sparingly. Landing/portal: ivory, navy, brass forward.

### 5.2 Typography (draft; final choices in design.md section 2)
- Display (landing, portal headings): a refined serif, e.g. Fraunces or Instrument Serif.
- UI and body: a modern grotesk, e.g. Inter or Geist, with tabular numbers for money and counts.
- Final pairing confirmed after your design guidance.

### 5.3 Components
Buttons, inputs, selects, date-time pickers, comboboxes (port/passenger search), tables (sort, filter, sticky header), side drawers, modals, tabs, stepper (wizard), badges/status pills, toasts, tooltips, timeline (itinerary), deck map grid, bed-capacity meter, stat cards, empty states, skeletons, printable statement layout.

### 5.4 Motion (draft; final rules in design.md section 4 and 5.8)
- Landing: hero entrance, scroll-reveal sections, parallax ocean/ship layer, animated route line across itinerary map.
- App: 150 to 250 ms transitions, drawer/modal slides, list item add/remove, toast slide, skeleton shimmer.
- All gated by `prefers-reduced-motion`.

### 5.5 Imagery
No ship photos exist in the schema. Use custom SVG illustrations (ship silhouettes, wave patterns, port route maps) and gradient art so the bundle works offline and stays on-brand. Image slots are clearly marked for real photography later.

### 5.6 Accessibility
WCAG 2.2 AA contrast, visible focus rings, keyboard-operable deck map and drag-and-drop (with a non-drag alternative), labelled form errors.

---

## 6. Logo

Horizontal lockup: icon left, wordmark right.
- Icon concept options (I will present 3 for you to pick):
  1. Ship bow whose hull line curves into a heart.
  2. Ship silhouette on a wave, the wave forming a cupped hand (care).
  3. Monogram "C" shaped as a hull with a heart-shaped porthole.
- Wordmark: "CARE" in the display serif with "CRUISE" in tracked small caps.
- Deliverables: full color, navy mono, white reversed, icon-only favicon. SVG.

---

## 7. Cancellation (industry practice)

Statuses shown in UI (DB columns later):
- **Trip:** Draft, On sale, Departed, Completed, Cancelled.
- **Group / booking:** Active, Cancelled (with date, reason, cancelled by).
- **Cabin booking:** Active, Released (cabin returns to inventory).
- **Package / reservation:** Active, Cancelled.

Behavior:
- Soft delete only. Cancelled records stay visible (greyed, struck through) with an audit trail; nothing is hard-deleted.
- Cancelling a group releases its cabins and shows a refund/credit line on the statement (payment refund recorded as a negative line, method shown).
- Cancellation requires a confirm dialog with reason field.
- Cancelling a trip is blocked or escalated when bookings exist (shows affected group count).

---

## 8. Columns the UI assumes (to add to DB later)

| Table | Assumed column | Why |
|---|---|---|
| `AK_TRIP` | `STATUS` | Draft / on sale / cancelled |
| `AK_GUEST_GROUP` | `STATUS`, `CANCELLED_DATE`, `CANCEL_REASON` | Cancellation |
| `AK_STATEROOM_BOOKING` | `STATUS` | Release cabin |
| `AK_ENT_RESERVATION_GUEST` | `CHECKED_IN_AT`, `FEE_APPLIED_USD` | Check-in and fee override |
| `AK_PAYMENT` | `PAYMENT_TYPE` (payment / refund) | Refunds on cancellation |
| `AK_USER_ACCOUNT` | `USERNAME` decoupled from email | Email change without login change |
| `AK_PACKAGE` (or a link table) | Which restaurant categories a package opens | Portal venue access; the mockup maps beverage packages to bars and dining packages to specialty restaurants |

Note on `AK_STATEROOM_BOOKING`: its primary key (trip, stateroom) cannot hold a cancelled row and a new booking of the same cabin at once. Either add `STATUS` to the key, or move released rows to a history table. The mockup deletes a released cabin's row and keeps cancelled rows only when a whole group is cancelled.

This list, with suggested types and the rules to enforce, is handed over as [db-assumptions.md](db-assumptions.md).

---

## 9. Bundle structure

```
care-ui-mockup/
  README.md                 how to run, how to navigate, role switcher
  dist/                     prebuilt static site, open index.html
  src/
    design-system/          tokens.css, motion.css
    components/             ui (controls), domain (route line, deck map...), booking, marketing (landing pieces)
    pages/
      public/               landing, login, set-password
      staff/admin/
      staff/planner/
      staff/booking/
      portal/
      system/               style guide (#/design-system), 403, 404
    mock/                   schema-shaped mock data and the in-memory store
    lib/                    derived values, rules and permissions, formatters
  public/media/             hero video and landing photos
  docs/
    screen-index.html       thumbnail map of every screen
    db-assumptions.md       section 8 list, expanded
  brand/
    logo/                   SVG variants + favicon
```

---

## 10. Build phases (detail in `checklist.md`)

1. Foundations: design best practices applied, tokens, typography, logo.
2. Mock data and rules layer (needs sample SQL).
3. Component library and style guide.
4. Public: landing, login, password flows.
5. App shell and role gating.
6. Admin console.
7. Trip planner.
8. Booking desk.
9. Passenger portal.
10. System states, polish, motion, accessibility pass.
11. Packaging: build, screen index, README, zip.

Each phase ends with a review checkpoint before the next starts.
