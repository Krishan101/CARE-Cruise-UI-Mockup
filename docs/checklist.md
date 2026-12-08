# CARE Cruise UI Mockup: Checklist

Legend: `[ ]` todo, `[~]` in progress, `[x]` done. Each phase ends with a **review gate**: nothing in the next phase starts until you approve.

**Git:** the mockup lives in its own GitHub repo. Every phase ends with one commit pushed straight to `master` (decided 7 Dec 2026). Each phase commit also runs `npm run build` (which refreshes the live GitHub Pages copy in `docs/index.html`), updates `README.md` (status and "What's in it" table) and any doc in `docs/` the phase changed.

---

## Phase 0: Planning
- [x] Read handoff doc and Part 1 report
- [x] Gap analysis and question round 1
- [x] Draft `plan.md` and `checklist.md`
- [x] Cancellation conflict resolved: cancellation included as soft statuses (gap 5), built in Phases 7 and 8
- [x] Receive design references (Hallmark, unslop, Astryx, 21st MCP)
- [x] Draft `direction.md` and `design.md`
- [x] Motion: parallax and expressive scroll on landing (exception, guardrails in design.md 4.2)
- [x] 21st MCP: skipped
- [x] Evaluate component and animation libraries (design.md 8.1)
- [x] Library picks: shadcn/ui + Origin UI + Motion + Lenis + 2 Magic UI pieces
- [x] **Review gate: plan, direction and design approved 7 Dec 2026**

## Phase 1: Foundations
- [x] Final color tokens per `design.md` section 1, AA contrast verified (32 of 32)
- [x] Font specimens set with real headlines (3 pairings)
- [x] Font pairing confirmed: Castoro + Hanken Grotesk + JetBrains Mono
- [x] Spacing, radius, shadow, motion tokens
- [x] Tailwind v4 `@theme` with tokens, default palette cleared, compile-tested
- [x] Logo: 3 icon concepts presented (`docs/phase1-review.html`)
- [x] Logo: Cradle picked, palette approved
- [x] Logo: refined (heart porthole), text outlined, 4 lockups, 3 marks, favicon SVG + 16/32/48 PNG, app icon 180/512
- [x] **Review gate: Phase 1 approved 7 Dec 2026**

## Phase 2: Mock data and rules (deferred by you, 7 Dec 2026; provisional version in place)
- [x] Provisional schema-shaped mock data from the handoff (`src/mock/data.ts`: 3 ships, 324 cabins, 4 trips, 19 passengers, 6 groups)
- [x] Derived calculators: age, trip start/end/nights, group statement and balance (`src/lib/derive.ts`)
- [x] Rule validators for handoff §7 rules 1 to 9, plus itinerary time order (`src/lib/rules.ts`), sanity-tested
- [x] Permission map by role (`can(role, capability)`)
- [ ] Replace provisional data with the real 771 rows from `AK_Project_Part1_data_mysql.sql` (on hold: building on demo data until the DB owner shares the file, decided 7 Dec 2026)
- [ ] **Review gate** (after the real data swap)

## Phase 3: Component library and style guide
- [x] Vite + React 19 + Tailwind v4 project, single-file build that opens from disk
- [x] shadcn/ui base components rebuilt on Radix with our tokens, defaults stripped (`src/components/ui`)
- [x] Buttons, inputs, input addons, fields, selects, checkbox, radio, switch
- [x] Tables (sortable, selected, cancelled rows), drawers, dialogs, popover, tooltip, menu, tabs, tags, keycaps, toasts
- [x] Domain: logo, route line (3 sizes), itinerary timeline, deck map (keyboard), bed meter, stats, money tween
- [x] Empty, loading, error, locked states and error summary
- [x] Living style guide at `#/design-system`, checked at 1440, no console errors
- [x] Moved to the phase that first needs them, and built there: date-time fields and stepper (Phase 7), passenger search and occupancy drag (Phase 8)
- [x] **Review gate: Phase 3 approved 7 Dec 2026**

## Phase 4: Public
- [x] Landing page: parallax hero (chart grid, horizon, route line), pinned voyage scroll, upcoming voyages, scroll-linked stateroom strip, deck map preview, onboard, packages, agent contact (posts nowhere, says so), footer with pausable port marquee
- [x] Lenis smooth scroll on landing only; every effect has a reduced-motion fallback (checked: full static page)
- [x] Landing rebuild (7 Dec 2026): looping debranded aerial video hero with pause control and focus-reveal headline, next-departure card; pinned voyage scroll and upcoming voyages kept; stateroom rail that expands on hover or focus; deck plan that opens a boarding pass in a folder and pre-fills the agent note; fanned venue cards you can flick, drag or step through, above the dining and entertainment lists; agent sheet with a send-and-fly email pill; section index on screens 1400px and wider. Checked at 1280, 1440 and 1920 and with reduced motion
- [x] Landing photos: 13 Gemini images from docs/image-prompts.md, right edge cut to remove the watermark, staterooms 16:9 at 1600px, venues cut portrait on the subject, 1.6 MB in all (`public/media/photos`, wired in `landing-media.ts`)
- [x] Login with demo accounts, unknown, wrong password and turned-off account errors
- [x] Forgot password message (no email reset in the schema: admin or agent sets a temporary password)
- [x] Forced password change with live rules (10+ chars, letter and number, not username or date of birth)
- [x] Role routing after sign-in (placeholders until Phases 6 to 9)
- [x] Checked at 1280 x 800, 1440 and 1920; no console errors
- [x] **Review gate: Phase 4 approved 7 Dec 2026**

## Phase 5: App shell
- [x] One staff shell at `/staff`: sidebar with 13 destinations in 6 sections, filtered by role capability; collapsible to an icon rail with tooltips (remembered)
- [x] Top bar: breadcrumb, jump-to-screen command menu (Ctrl or Cmd + K, keyboard navigable), account menu with change password dialog and sign out
- [x] Passenger portal shell at `/portal`: top navigation on harbor white, trip line, trip switcher when a passenger has more than one voyage
- [x] Guards: signed-out users go to sign in, staff and passengers are kept in their own areas, forced password change is enforced
- [x] 403 inside the shell (names the roles that can open it), 404 inside each shell and on its own
- [x] Mockup-only role switcher (dashed "view as" control) to review every role without signing out
- [x] Placeholders for every destination listing what its phase builds
- [x] **Review gate: approved 7 Dec 2026**

> **Phases 6 to 9 were built back to back** at your request (7 Dec 2026, "build everything until Phase 10"). Their review gates are collected into one review before Phase 10.

## Phase 6: Admin console
- [x] Editable in-memory store (`src/mock/store.ts`): every screen and every rule reads the same data, changes last until reload
- [x] Admin dashboard: ships and lock status, trips on sale, staff and passenger login health, catalogs, recent accounts
- [x] Staff accounts: search and filter in the URL, create with temporary password, edit permission level, turn on and off, reset password; admins cannot change their own role or turn themselves off
- [x] Passenger logins: create login (username is email, first password is date of birth), reset, turn on and off
- [x] Catalogs (ports, stateroom types, entertainment, packages): one table-and-drawer pattern, validation mirrors the CHECK constraints, rows in use cannot be deleted and the drawer says where they are used
- [x] Ships: list with lock status, create from the default layout
- [x] Ship builder: cabins on the deck map (select to edit, unique cabin number per ship), entertainment units with floors, restaurants (cuisine only for specialty, 24-hour toggle); read only with a locked banner once a trip uses the ship
- [x] **Review gate: approved 7 Dec 2026** (after the independent review and visual sweep below)

## Phase 7: Trip planner
- [x] Trips list: derived route, dates and nights, cabins priced and booked, status; filters in the URL; put on sale, back to draft
- [x] Trip editor: port calls with drag or arrow-button reorder (keyboard drag too), date-time fields, first call has no arrival and last no departure, live derived summary and route preview, checks for time order and ship overlap; creating a trip locks the ship's layout
- [x] Cabin pricing: deck map selection (by deck, location or not priced), price and per-guest surcharge, stop offering; booked cabins keep their price; location averages with the order warning
- [x] Trip cancellation: reason required, acknowledgement when groups exist, cancels groups and releases cabins
- [x] Date-time picker: native `datetime-local` styled with our tokens (accessible, no extra library)
- [x] **Review gate: approved 7 Dec 2026** (after the independent review and visual sweep below)

## Phase 8: Booking desk
- [x] Booking dashboard (operations only): next departure, guests booked, outstanding balance, check-ins to do, cabins booked by voyage, balances to collect, recent cabin bookings
- [x] Passengers: search by email, phone or name; create and edit in a drawer; live duplicate match on email and phone offers the existing record
- [x] New booking wizard, 9 steps (voyage, lead, group, cabins, who sleeps where, packages, entertainment, payment, review); each rule is checked at its step, nothing is written until confirm
- [x] Group workspace tabs: overview, members, cabins and occupancy, packages, entertainment, payments, statement
- [x] Occupancy drag and drop with a menu on every guest as the keyboard alternative; bed rule (under 5 needs no bed) blocks over-filling
- [x] Package matrix with age guard checked on the trip start date (greyed boxes explain why)
- [x] Entertainment reservations (fee shown, charged at check-in)
- [x] Payments and refunds (refund capped at amount paid)
- [x] Check-in by voyage with fee prefilled from the catalog and a per-guest override; undo
- [x] Printable statement (print shows only the statement)
- [x] Group cancellation (cancels cabins, clears occupancy, packages and reservations drop off the statement) and single cabin release
- [x] Checked at 1440 with a full wizard run to a confirmed booking; no console errors
- [x] **Review gate: approved 7 Dec 2026** (after the independent review and visual sweep below)

## Phase 9: Passenger portal
- [x] My voyage: voyage title, days-to-go countdown, boarding port and sailing time, hero route line, itinerary, at-a-glance links (cabin, balance, next reservation)
- [x] Trip switcher in the portal header when a passenger has more than one voyage (demo: `anika.patel@example.com`), remembered for the tab
- [x] Cabin: number, type and facts, who shares it (under 5 shares a bed), the rest of the group's cabins, deck plan with your cabin marked
- [x] Packages and dining: your packages with what they open, restaurants and bars by deck with hours, tagged where your package applies
- [x] Entertainment: your group's reservations, deck, who is included, fee or included, checked-in state
- [x] Statement: charges, paid, balance, full printable statement
- [x] Profile: contact details with validation and duplicate checks, email change keeps the username, change password
- [x] Empty state when a passenger has no active voyage
- [x] Checked at 1280, 1440 and 1920 with reduced motion; no console errors
- [x] **Review gate: approved 7 Dec 2026** (after the independent review and visual sweep below)

## Review of Phases 6 to 9 (7 Dec 2026)
An independent reviewer that had not seen the work audited every Phase 6 to 9 screen at 1280, 1440 and 1920 against `design.md` sections 0 and 9, ran the flows for all four roles, traced the keyboard, and ran Hallmark's sloplint. 37 findings (3 blockers, 12 major, 17 minor, 5 nit). Fixed:
- [x] Blockers: one group per trip enforced when the voyage changes after the lead is picked and on the duplicate-match "Use this passenger" card; deck map keeps readable cells at 1280 and 1440 (detail pane moves under the map, deck tabs no longer wrap)
- [x] Payments capped at the balance (wizard and Payments tab); a trip moved to another ship drops the old ship's prices; itinerary date-time fields show their full value
- [x] Every clickable row has a real button or link for the keyboard; sheets and dialogs return focus to what opened them; the occupancy menu keeps focus on the moved guest
- [x] Focus rings appear instantly (outline removed from the focused transition list); the sidebar snaps instead of animating width
- [x] Destructive actions run with an Undo toast (release cabin, remove reservation, stop offering, remove cabin, unit or restaurant, turn off a login)
- [x] Cancelled groups' packages are read only; credits show as credits (tags, portal, refund default, "Refund" in Still to do); trip cancel clears occupancy
- [x] Top bar no longer wraps at 1280; admin sidebar fits at 800px tall; check-in uses secondary buttons and the mock clock
- [x] Empty states added (passenger logins filtered, ships, recent bookings, check-in with everyone done); copy and plurals; breadcrumb names the record; locked banner links to the trip; statement columns align and print cleanly; package matrix fits at 1280; voyage cards follow the radio keyboard pattern; failed submits focus the first invalid field; neutral package categories; icon sizes; Tailwind scans only `src`
- [x] Rechecked: full wizard run, portal, 1280 and 1440 screenshots, contrast 32 of 32, no console errors
- [x] Visual sweep of every page and overlay at 1280, 1440 and 1920 (7 Dec 2026): table alignment rule (text left, figures right in compact columns, edge padding); selects and menus now open above drawers, dialogs and the portal header; two-line menu items; wizard action bar spans the full width; route labels spaced by their width so long names never collide; deck map bow fixed at 120px and no stray scroll at 1280; Book cabins sheet layout; check-in rows; trip editor summary; form card padding; staff 404 breadcrumb; portal nav and title alignment; landing strip, contact select, marquee control and voyage gap; copy that read as unfinished; eyebrow labels removed
- [x] Carried into Phase 10: disabled controls now have their own state (done in Phase 10); native date inputs keep the browser format (documented in design.md 8, kept on purpose)

## Phase 10: Polish
- [x] Nine-pass review (`design.md` section 9) on every screen: 34 screens (23 staff, 6 portal, landing, sign in, set password, style guide, 404) at 1280, 1440 and 1920, full-page screenshots
- [x] Hallmark `sloplint` clean: every FAIL fixed except the Hallmark stamp comment (a Hallmark house convention, not applicable); remaining REFLEX and WARN items are justified (mono on IDs and codes, in-memory success messages in a mockup, FocusReveal renders an h1)
- [x] Disabled controls: buttons, inputs, selects, checkboxes, radios, switches, tabs and menu items use a flat well and muted text instead of fading; loading buttons keep their colour
- [x] Motion pass: no width or height animation and no `transition-all` anywhere; landing scroll holds 60 fps (median and 95th percentile frame 16.7 ms); reduced motion: static voyage section with even spacing, still port names with no idle pause control
- [x] Accessibility pass: axe-core on all 34 screens at 3 widths, zero violations (fixed: deck plan roles and cabin names, logo link names, empty action headers, heading order on group tabs, ship builder and statement, style guide loading region, “Optional” contrast on the agent form); contrast 32 of 32 with the tinted surface; Tab walk on 8 key pages, every stop shows a focus ring (fixed: tab panels, stateroom cards, agent email pill)
- [x] Empty, loading, error states: every list shows a specific empty state when a search finds nothing (wording and quotes made consistent); data is in memory so there is no loading wait in the mockup (skeletons live in the style guide for the developer)
- [x] Visual QA fixes: dashboard fleet table no longer wraps at 1280, passenger phone numbers on one line; typographic apostrophes and quotes in all copy
- [x] **Review gate: approved 7 Dec 2026**

## Phase 11: Packaging
- [x] Production build to `dist/` (single `index.html` with fonts and code inlined, plus `media/` for the video and photos)
- [x] `docs/screen-index.html`: 37 screens with thumbnails, routes and the account to sign in as, linked into the live mockup
- [x] `docs/db-assumptions.md`: columns to add with suggested types, the booking key issue, rules to enforce in the database, derived values, accounts and roles
- [x] README: status, how to run, routes, roles and demo accounts, docs, project layout, credits
- [x] Zip and deliver: `CARE-Cruise-UI-Mockup.zip` (source, docs, brand and the ready-to-open build, without `node_modules`)
- [x] Docs brought up to date (8 Dec 2026): README trimmed to what is needed to understand and run the mockup; `design.md` gains the landing components (5.8), the disabled, loading and focus states, deck plan semantics and media notes; `direction.md` and `plan.md` match the landing as built; unused landing files removed
- [ ] **Final review**
