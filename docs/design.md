# CARE Cruise: Design System

The locked system. Every screen reads this first. `direction.md` explains the reasoning; this file holds the rules and values. Change it on purpose, never locally in a component.

**Status:** v1.3 (8 Dec 2026): Phase 1 locked; updated through Phase 10 with the landing components (5.8), control states (5.2) and deck plan semantics. Colors contrast-verified (32 of 32 pairs pass, see `docs/phase1-review.html`). Fonts: Castoro, Hanken Grotesk, JetBrains Mono. Logo: Cradle (`brand/logo/`).
**Stack:** React + Tailwind v4. Tokens live in `src/design-system/tokens.css` as CSS custom properties and are exposed to Tailwind through `@theme`.

---

## 0. The Floor (never waived)

1. Every color, font, radius, shadow, duration and easing comes from a token. No hex, no `font-family`, no arbitrary Tailwind values like `mt-[13px]` or `bg-[#123]` outside `tokens.css`.
2. Never `transition-all`. Name the properties (`transition-colors`, `transition-[transform,opacity]`). Never animate width, height, top, left or margins.
3. Every interactive element has a visible `:focus-visible` ring that appears instantly.
4. Every animation has a `prefers-reduced-motion: reduce` fallback. Content is visible without JavaScript animation.
5. No invented metrics, testimonials, ratings or logos. Mock data is plausible and clearly sample data.
6. No eyebrow labels. No tracked uppercase labels on headings, table heads, tabs, nav or tags. Sentence case.
7. No purple or blue-to-purple gradients, no hue-to-hue gradients on surfaces, no gradient text, no glows, no colored shadows.
8. No emoji as icons. One icon set (lucide), one size, one stroke.
9. No card inside a card. No white cards on a tinted page.
10. No em or en dashes in UI copy. No exclamation marks.
11. `overflow-x: clip` on `html` and `body`, never `hidden`.
12. Color is never the only signal. Status always has text or a shape as well.

---

## 1. Color

All values in OKLCH. Hex in comments is approximate, for reference only.

### 1.1 Neutrals (cool, tinted toward the sea, hue about 250)

| Token | Value | Use |
|---|---|---|
| `--color-paper` | `oklch(98.6% 0.003 250)` | Staff app page background (#f8f9fb) |
| `--color-paper-2` | `oklch(96.6% 0.005 250)` | Sidebar, wells, table header band (#f1f3f6) |
| `--color-paper-3` | `oklch(93.8% 0.007 250)` | Active row, raised input, hover surface (#e7eaef) |
| `--color-surface` | `oklch(99.8% 0.005 250)` | Cards, drawers, dialogs, inputs (tinted a touch toward the neutral hue, Phase 10) |
| `--color-harbor` | `oklch(97.6% 0.008 232)` | Landing and portal ground (cool harbor white, never cream) |
| `--color-ink` | `oklch(21% 0.025 258)` | Primary text (#141b29) |
| `--color-ink-2` | `oklch(42% 0.02 258)` | Secondary text (#4a5263) |
| `--color-muted` | `oklch(51% 0.016 258)` | Meta, captions, icons (#60676f). 4.8:1 or better on every surface |
| `--color-rule` | `oklch(21% 0.025 258 / 0.09)` | Hairlines and borders |
| `--color-rule-strong` | `oklch(21% 0.025 258 / 0.48)` | Input and control borders, 3.2:1 (WCAG 1.4.11) |

Three text roles only: ink, ink-2, muted.

### 1.2 Brand

| Token | Value | Use |
|---|---|---|
| `--color-navy-900` | `oklch(22% 0.055 258)` | Landing field, sidebar active text (#0e1d36). The portal header uses harbor white with a brass-ink active underline (changed in Phase 9 so the portal reads calmer than the landing page) |
| `--color-navy-800` | `oklch(28% 0.065 258)` | Primary button hover, raised navy surface |
| `--color-navy-700` | `oklch(35% 0.08 258)` | **Primary button fill** everywhere (#1f3a63) |
| `--color-brass` | `oklch(74% 0.105 78)` | Accent on navy surfaces, landing and portal only (#c9a15a) |
| `--color-brass-ink` | `oklch(49% 0.09 70)` | Brass used as text or icon on light ground (6.0:1 on harbor) |
| `--color-sea` | `oklch(50% 0.11 238)` | Staff accent: selection, active tab, links (#1f6aa5) |
| `--color-focus` | `oklch(56% 0.17 242)` | Focus ring, all surfaces, 2px outline + 2px offset |

**Accent footprint:** under 5% of any staff screen. Brass never appears in staff chrome.

### 1.3 Semantic (toned to sit in the palette)

| Token | Value | Paired text token |
|---|---|---|
| `--color-success` | `oklch(49% 0.12 155)` | `--color-success-soft` `oklch(95% 0.03 155)` background |
| `--color-warning` | `oklch(66% 0.14 58)` | `--color-warning-soft` `oklch(96% 0.035 70)`, text uses ink |
| `--color-danger` | `oklch(54% 0.17 25)` | `--color-danger-soft` `oklch(96% 0.025 25)` |
| `--color-info` | `= --color-sea` | `--color-info-soft` `oklch(96% 0.02 238)` |

### 1.4 Data colors (the deck map moment)

Cabin location encodes price order (`FORWARD < AFTER < LEFT < RIGHT`), so it is one sequential ramp, light to deep:

| Token | Location | Value |
|---|---|---|
| `--loc-forward` | FORWARD | `oklch(91% 0.035 228)` |
| `--loc-after` | AFTER | `oklch(80% 0.065 230)` |
| `--loc-left` | LEFT | `oklch(66% 0.09 234)` |
| `--loc-right` | RIGHT | `oklch(51% 0.10 240)` *(white text)* |

Cabin status is drawn on top of location, never as a new hue:

| Status | Treatment |
|---|---|
| Available | Location fill |
| Selected (in this booking) | Navy-700 fill, white cabin number, 2px brass ring on landing/portal or 2px focus-blue ring in staff app |
| Booked by another group | `paper-3` fill, diagonal hatch, muted number |
| Not priced for this trip | Surface fill, dashed `rule-strong` outline |
| Locked / unavailable | 55% opacity, `cursor: not-allowed` |

Charts: one accent series (sea in staff, brass in portal), everything else in neutral steps. Several hues only when series must be told apart.

---

## 2. Typography

### 2.1 Families (locked 7 Dec 2026)

| Role | Family (free, self-hosted via Fontsource) | Notes |
|---|---|---|
| Display serif | **Castoro** 400 (`@fontsource/castoro`) | Landing and portal headlines and the wordmark only. Never on labels, buttons, tables or data. |
| UI / body | **Hanken Grotesk** variable (`@fontsource-variable/hanken-grotesk`) | Everything else, both surfaces. |
| Mono (outlier) | **JetBrains Mono** variable (`@fontsource-variable/jetbrains-mono`) | One role only: cabin numbers, booking and payment IDs, coordinates. |

Avoided on purpose: Inter, Roboto, Poppins, DM Sans, Montserrat (unchosen defaults) and Playfair, Cormorant, Fraunces, Instrument Serif (saturated "luxury" picks).

Rules: `font-display: swap`, `font-synthesis: none`, load only weights used, `tabular-nums` on every figure that compares (money, counts, nights, beds).

### 2.2 Weights
400 and 500. 600 only for rare emphasis (a total due). No 700 to 900. Hierarchy comes from size and color, not weight. No italic for emphasis.

### 2.3 Scales

**Staff app** (ratio about 1.15, fixed, no fluid type):

| Token | Size / line height | Use |
|---|---|---|
| `text-xs` | 12 / 16 | Meta, counts, table footnotes |
| `text-sm` | 13 / 20 | Secondary text, helper text, table cells (dense) |
| `text-base` | 14 / 20 | Body, inputs, nav items, table cells |
| `text-md` | 16 / 24 | Section titles, drawer titles |
| `text-lg` | 20 / 28 | Page titles |
| `text-xl` | 24 / 30 | Stat figures |
| `text-2xl` | 30 / 36 | Statement total due |

**Landing and portal** (ratio 1.25 from 16):

| Token | Size / line height | Use |
|---|---|---|
| `text-body` | 16 to 17 / 1.6 | Paragraphs, 45 to 70ch measure |
| `text-lead` | 20 / 1.5 | Hero sentence, section intros |
| `text-h3` | 25 / 1.25 | Card titles |
| `text-h2` | 39 / 1.12 | Section heads, tracking -0.02em |
| `text-display` | `clamp(3.5rem, 5.2vw, 5.25rem)` / 1.04 | Hero headline, tracking -0.03em, held at 1440+ |

Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`. Never negative tracking under 16px.

---

## 3. Space, layout, shape, depth

### 3.1 Spacing (4px grid)
`2 · 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 128` (Tailwind defaults already map to this; never use an off-grid value).

- Inside controls 4 to 12. Between related rows 2 to 8. Between groups 12 to 24. Between app sections 32 to 48. Between landing sections 96 to 128.
- Space inside a group is always smaller than space between groups.

### 3.2 Layout

| Area | Rule |
|---|---|
| Staff shell | Sidebar 248px (collapsible to 64px icon rail), top bar 56px, content padding 32px, content max 1600px. |
| Sidebar nav | Rows 36px, gap 2px, icons in one 18px column, section label 24px above and 8px below its items. |
| Landing / portal container | Max 1240px, gutters grow beyond it at 1920; grids keep their column count. |
| Landing hero | Headline, one sentence and the primary action all visible at 1280 x 800 without scrolling. |
| Viewport | Desktop only, designed and checked at 1280, 1440 and 1920. |

### 3.3 Radius (concentric: inner = outer minus padding, minimum 4)

| Token | px | Use |
|---|---|---|
| `--radius-xs` | 4 | Tags, keycaps, cabin cells on deck map |
| `--radius-sm` | 8 | Buttons, inputs, selects, table row highlight |
| `--radius-md` | 12 | Cards, popovers |
| `--radius-lg` | 16 | Drawers, dialogs, landing panels |

Not everything is a pill. Pills only for status tags.

### 3.4 Depth (surface ladder)
Whitespace, then a hairline, then a tinted well, then a card. Climb only as far as needed.

| Token | Value | Use |
|---|---|---|
| `--shadow-card` | `0 1px 2px oklch(21% 0.025 258 / 0.06)` | Cards (border **or** shadow, never both) |
| `--shadow-overlay` | `0 12px 32px oklch(21% 0.025 258 / 0.14)` | Floating layers only: menus, popovers, drawers, dialogs, toasts |

### 3.5 Z-index
base 1, raised 10, dropdown 100, sticky 200, sticky-nav 300, modal 400, toast 500, tooltip 600.

---

## 4. Motion

| Token | Value |
|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` (arrivals) |
| `--ease-in` | `cubic-bezier(0.55, 0, 1, 0.45)` (exits) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` (toggles) |
| `--dur-micro` | 120ms (press, color, check) |
| `--dur-short` | 220ms (hover, tooltip, menu, tab) |
| `--dur-long` | 420ms (drawer, dialog, reveal) |

- Exits run at 60 to 75% of the enter duration. Stagger 30 to 50ms between rows, 500ms total at most.
- Only `transform` and `opacity` (plus `clip-path` for the route line draw).
- Hover is one signal: a color or surface step. Press is a 1px drop. No `hover:scale`, no bounce, no springs on UI state.
- Tooltips: 800ms hover delay, 0 on focus. Focus rings never animate.
- Banned everywhere: custom cursors and cursor trails, `animate-pulse` or `animate-ping` on anything not live, shimmer or glitch on text, glows, bouncy springs on controls, WebGL backgrounds.
- Changed numbers (totals, balances, bed counts) tween from the old value over 400ms, final value announced via `aria-live="polite"`.

### 4.1 Motion budget by surface

| Surface | Allowed |
|---|---|
| Landing | Looping hero video with a pause control and slow drift, one-time focus reveal on the headline, the pinned voyage scroll, section reveals, the interactive pieces in section 5.8, one pausable marquee, smooth scroll. See `direction.md` section 6. |
| Portal | Load fade-and-rise, route draw, countdown tick, light header parallax (max 40px travel). |
| Staff app | State transitions only, `--dur-micro` and `--dur-short`. |

### 4.2 Parallax and scroll guardrails (landing and portal)

The exception to the references is allowed only under these rules:

1. **Engine:** Motion (`useScroll`, `useTransform`, `useSpring` for smoothing scroll values only, never for UI state). Smooth scroll via Lenis (MIT), landing page only, disabled under reduced motion.
2. **Transform and opacity only.** Parallax moves layers with `translate3d`; never `top`, `background-position` or height.
3. **Depth speeds:** background 0.2 to 0.4, midground 0.5 to 0.7, foreground 1.0. Text always sits on the foreground layer and never moves at a different speed from its own block.
4. **Readability first:** headlines are fully legible and still at their resting position; parallax never pushes text out of the 1280 x 800 first screen.
5. **Pinned sections:** scroll length at most 3 viewport heights; a visible progress cue (port count or the route) shows how far is left; content is reachable by keyboard and by anchor links that skip the pin.
6. **Reveals:** 16 to 24px rise plus fade, 500 to 700ms, `--ease-out`, stagger 60 to 100ms, each section reveals once.
7. **Loops:** the marquee runs at 60s, pauses on hover and focus, and has a pause control. Autoplaying pieces (the venue cards) step every 3.2s at most and pause on hover and focus.
8. **Reduced motion:** every layer shows its final position, pins become normal sections, the marquee is static and its pause control is hidden, smooth scroll is off, the video shows its poster. The page is complete without any of it.
9. **Performance:** 60fps target at 1440; `will-change` only on active parallax layers, removed when off screen; images in parallax layers at most 300 KB each.
10. **Video:** the hero video is muted, looped and at most 2 MB, plays only while the hero is on screen, and has a visible pause control. Under reduced motion it stays on its poster frame.
11. **Interactive pieces** (section 5.8) animate transform and opacity only (layout changes through Motion's transform-based layout animation, never a width transition), work by mouse, touch and keyboard, and fall back to instant state changes under reduced motion.

---

## 5. Components (Foundations, Components, Patterns)

Structure borrowed from Astryx: three layers, consistent props, theming only through tokens, every component's source owned in our repo.

### 5.1 Prop conventions (all components)
- `variant` (`primary | secondary | ghost | danger`), `size` (`sm | md | lg`), `tone` (`neutral | info | success | warning | danger`).
- `disabled`, `loading`, `invalid` as booleans. `className` passes through for one-off layout only, never for color or type.
- Names are nouns (`Button`, `DeckMap`, `RouteLine`). Event props are `onX`.

### 5.2 Every control draws all states
Default, hover, focus-visible, active (pressed), disabled, loading, invalid, and selected where it applies. A component is not done until each state exists in the style guide.

- **Disabled** is its own state, never a faded copy: a flat well (`paper-2` or `paper-3`) with `muted` text, a quiet border and no hover. A checked checkbox or switch that is disabled fills with `muted`. Disabled menu and select items use `muted` text.
- **Loading** buttons are disabled for input but keep their colour and show a spinner (`aria-busy`), so they read as progress rather than refusal.
- **Focus** is a 2px outline in `focus` (on navy, `brass`), offset 2px, shown instantly. Tab panels, cards that open on focus and composite fields (outline on the wrapper when the inner input has focus) all show it.

### 5.3 Controls

| Component | Spec |
|---|---|
| Button | App heights 32 / 36 / 40, landing 48. Primary = navy-700 fill, white text. Secondary = surface + hairline, ink text. Ghost = text only. Danger = secondary style with danger text, filled only inside a confirm dialog. One filled primary per view. Icon 16px, gap 8. |
| Input | Height matches neighboring button. Constant 1px border; focus is an inset outline, never a border-width change. Label above, never floating. Helper line reserved so errors do not shift layout. Validate on blur, then on input. |
| Select / Combobox | Port picker, passenger lookup, ship picker. Type to filter, keyboard navigable, shows "No match. Create passenger" action in lookups. |
| Date and date-time | Itinerary arrival and departure. Shows the derived night count inline. |
| Checkbox, radio, switch | 16px boxes, 44px hit area. Switch only for instant settings, never in forms that submit. |
| Tag / status | Small pill, `tone` color soft background + text. Always has a word: Active, Cancelled, Draft, On sale, Locked. |
| Keycap | For shortcuts (`⌘ K`), mono, xs radius. |

### 5.4 Containers and feedback

| Component | Spec |
|---|---|
| Table | Full width, horizontal hairlines only, no outer border, sentence-case heads that never wrap. **Alignment:** names, text, dates, identifiers (cabin numbers, references) and status tags left; quantities and money (counts, ages, nights, prices, totals) right, in tabular figures, in a compact column (min 128px) so figures sit together under their heading while text columns take the spare width; a non-numeric value in a number column ("None", "Free") follows the column. First and last cells get 16 and 20px inner padding so nothing touches the frame, sticky header, row hover = paper-2, selected row = paper-3 + sea left edge, keyboard focus distinct from selection. |
| Drawer | Right side, 480px (forms) or 720px (detail). Default editor for catalog rows and quick edits. Modal is the last resort. |
| Dialog | Confirmations and destructive actions only. Cancellation dialog has a required reason field and lists consequences (cabins released, refund due). |
| Tabs | Underline indicator moved by transform. State lives in the URL. |
| Stepper | Booking wizard. Shows completed, current, upcoming, and blocked steps. Steps are revisitable. |
| Toast | Failures and effects the page cannot show only. Bottom right, 5s, pauses on hover, error toasts stay until dismissed and offer Retry. Silent success when the result is visible. |
| Empty state | What is empty, why it matters, one action. No illustration. |
| Skeleton | Same shape as the content it replaces, static (no shimmer), shows after 200ms. |
| Locked banner | Ship structure locked: lock icon, one line naming the trip that locked it, link to that trip. |
| Error summary | Top of a form after a failed submit, links to each invalid field, focus moves to it. |
| Stat | Label, figure, comparison with its baseline (*12 of 40 cabins, 30%*). No icon tiles, no sparklines, no trend arrows. |

### 5.5 Domain components (the moments)

| Component | Spec |
|---|---|
| **RouteLine** (signature) | Ports as small marks on a thin plotted line, port names below, nights between calls as mono labels, embark and disembark marks distinct. Sizes: `inline` (table cell), `card`, `hero`. Draws in once on first view. Built in SVG from segment data. |
| **DeckMap** | Deck tabs or stacked decks, cabins as cells positioned by location (forward, after, left, right bands), colored per section 1.4, cabin number in mono. Hover or focus shows the cabin’s type, beds, price and surcharge beside the plan. A labelled group of toggle buttons (`aria-pressed`) with one tab stop; arrow keys move, Space or Enter selects. Each cabin’s name starts with the number it shows. Legend always visible. |
| **ItineraryEditor** | Vertical timeline of port calls with drag handle and keyboard reorder, arrival and departure fields, live derived summary (start port, end port, nights) and RouteLine preview. Overlap and time-order errors inline. |
| **OccupancyBoard** | Booked cabins as columns, group members as chips. Drag a member into a cabin, or use the "Assign to" menu (keyboard path). Each cabin shows a bed meter: guests 5+ against `NUM_BEDS`, under-5 guests shown separately as "no bed". Over capacity blocks the drop with a reason. |
| **BedMeter** | Segmented bar, one segment per bed, filled per guest aged 5+. |
| **PackageMatrix** | Guests as rows, packages as columns, checkbox cells. Ineligible cells disabled with a reason tooltip (*Under 21 on 14 Mar 2027*). Row and column totals update live. |
| **Money** | `Intl.NumberFormat` USD, always two decimals, tabular. Negative values (refunds) shown with a minus sign and "Refund" label, not red alone. |
| **Statement** | Printable A4/Letter layout: header with RouteLine, line items grouped (cabins, surcharges, packages, entertainment fees, payments, refunds), running balance, total due. Print CSS hides app chrome. |

### 5.6 Patterns (page recipes)

| Pattern | Used by |
|---|---|
| Table page (title, filters row, table, pagination, empty/loading/error) | Staff accounts, catalogs, ships, trips, passengers |
| Detail page with tabs | Ship builder, trip editor, group workspace |
| Drawer form | Catalog rows, passenger create/edit, staff create/edit, payment entry |
| Wizard | New booking |
| Dashboard | Admin, booking desk: 3 to 4 stat figures in a row, one main chart (occupancy by upcoming trip, bars), one ranked list or short table beside it |
| Portal page | Passenger portal: harbor ground, display serif title, content cards on one level |
| Print page | Statement |

### 5.7 Every data region has four states
Loading (skeleton), empty (reason + one action), error (what broke + Retry), full. A screen that only draws "full" is a quarter done.

### 5.8 Landing components (interactive and animated)
Landing only, in `src/components/marketing/` and `src/pages/public/LandingPage.tsx`. Several are adapted from Thinking Gods component briefs and Veloria, recoloured to our tokens with no glows or sheens.

| Component | What it does | Input | Reduced motion |
|---|---|---|---|
| **Hero video** | Debranded aerial cruise loop under a navy scrim; drifts slower than the page and the copy fades as you leave the hero. Next-departure card in the corner. | Pause and play button | Poster frame, no drift |
| **FocusReveal** | Hero headline starts soft; a focus frame travels word to word and each word sharpens as the frame covers it. Runs once, then the frame fades. | None | Sharp text, no frame |
| **VoyageScroll** | Pinned section: scrolling sails the route port by port; the current call and the night count update. | Scroll, or anchor links that skip the pin | Normal section, all ports listed |
| **ExpandedCards** (staterooms) | Rail of tall slivers, one per stateroom type; the hovered or focused one widens into a card with photo, beds, size and starting price. | Hover, focus, Tab; cycles on touch | Instant open, no slide |
| **DeckPreview + BoardingFolder** | Deck plan of a real ship; picking an open cabin drops the folder face and raises a boarding pass for that cabin. "Ask an agent to hold it" fills the agent note. | Click or keyboard on the plan | Instant open |
| **FlickCards** (venues) | Fanned 3D deck of venue photos; the front card can be dragged or flicked and the fan turns one step. All cards move on one 0.7s curve, stacking order animates with the move, the card that wraps is hidden while it crosses. | Drag, arrow buttons, arrow keys, autoplay 3.2s (paused on hover and focus) | Instant step, no autoplay |
| **SendHello** | Email pill in the agent form; sending lifts the text off as a paper plane and turns the button into a tick, then resets. Posts nowhere and says so. | Enter or the send button | Instant states |
| **GuestStepper** | Guests sailing count with minus and plus buttons (minimum 1); the number can also be typed. | Buttons, typing | n/a |
| **SectionIndex** | Numbered rail on the right edge marking the section in view; jumps to any section. Only at 1400px and wider. | Click, keyboard | n/a |
| **Marquee** | Port names in brass in the agent band, 60s loop. | Pause control; pauses on hover and focus | Static, control hidden |
| **Reveal** | Section blocks rise 20px and fade in once as they enter. | None | Shown in place |

---

## 6. Screen rules

### Staff app
- Density is the design: controls 32 to 40px, tables before cards, inline editing and drawers before modals.
- Page header = page title + one primary action on the right. Context, not greetings.
- Filters, tabs and pagination reflected in the URL.
- Destructive actions are confirmed or undoable. Cancellation is soft: cancelled rows stay visible, struck through in muted ink, with a Cancelled tag.
- Role gating: actions a role cannot take are hidden, not disabled, except where seeing them teaches something (then disabled with a tooltip naming the required role).

### Landing
- Motion per `direction.md` section 6 and section 4.2 here.
- One idea per screen, about 80 words per screen, 6 to 9 sections.
- Hero: headline of 7 words or fewer, one sentence of 12 words or fewer, one primary action ("Talk to a booking agent") and at most one secondary ("See itineraries").
- Nav: wordmark, 4 to 5 links, one button ("Talk to an agent"). "Sign in" is a quiet text link. The nav turns navy over the hero and harbor white past it.
- Section heads say what the visitor will see, in plain words, never category labels (*Features*, *Why us*). Avoid number formulas (*Nine places to eat, eight ways to play*).
- Section header layout: the heading with its short intro directly under it, left aligned, max 2xl wide. No split headers with the intro pushed to the far right.
- Photos: stateroom photos are 16:9 at 1600px, venue photos are cut portrait on their subject; all live in `public/media/photos` and are wired in `landing-media.ts`. Generated images have their watermark edge cropped off before use (prompts in `docs/image-prompts.md`).

### Portal
- First screen answers: which trip, when, which cabin, what I owe.
- Trip switcher appears only when the passenger has more than one trip.
- Email change shows that the login username stays the same.

---

## 7. Accessibility
- WCAG 2.2 AA: body text 4.5:1, large text and UI parts 3:1.
- Keyboard path for every interaction, including deck map, occupancy drag and itinerary reorder.
- Focus moves into drawers and dialogs, returns on close. Background `inert` while open.
- `aria-live="polite"` for totals, balances and validation results.
- Every field has a `<label>`, the right `type`, `autocomplete` and `inputmode`.
- Checked in Phase 10 with axe-core on every screen at 1280, 1440 and 1920: zero violations. Targets in tables and inline links rely on the WCAG 2.5.8 spacing exception.

---

## 8. Implementation notes for the developer
- **Tailwind v4:** tokens in `tokens.css`, mapped in `@theme` so classes read `bg-paper`, `text-ink-2`, `rounded-sm`, `duration-short`, `ease-out`. Arbitrary values are a lint error.
- **Icons:** `lucide-react` only (16 or 18px, stroke 1.5). Components that ship Remix icons are converted.
- **21st MCP (optional):** use `search` and `get_component` to find starting points for complex pieces. Needs your API key.

### 8.1 Component sources (evaluated from their GitHub repos, Dec 2026)

One primitive layer only: **Radix**. Libraries built on a different primitive layer (React Aria Components, Base UI) are not mixed in, because two systems mean two keyboard and focus behaviors.

| Source | License | Verdict | What we take |
|---|---|---|---|
| **shadcn/ui** (Radix + Tailwind v4) | MIT | **Foundation** | Button, input, field, select, combobox, command, dialog, alert-dialog, sheet/drawer, popover, tooltip, tabs, table, sidebar, breadcrumb, pagination, badge, kbd, skeleton, empty, sonner toast, calendar, chart, checkbox, radio, switch, scroll-area, separator. Copied into `src/components/ui`, then fully re-tokenized. |
| **Origin UI** (legacy `apps/origin`, 600 shadcn-compatible comps) | MIT | **Pattern source** | Date and date-time pickers (uses `@internationalized/date`), steppers, vertical timeline (itinerary editor base), TanStack table with sort, filter and pagination (all table pages), dnd-kit drag patterns (occupancy board), input variants with addons ($, nights), number field. Not the newer coss ui package (Base UI). |
| **Motion** (framer-motion) | MIT | **Adopt** | `AnimatePresence` for drawers, toasts and rows entering and leaving; `layout` animations for occupancy chips moving between cabins and the itinerary reorder; `pathLength` for the RouteLine draw; `useScroll` and `useTransform` for the hero drift and the pinned voyage scroll; drag, keyframes and layout animation for the landing pieces in section 5.8 (used instead of GSAP, which some of the briefs called for). |
| **Lenis** | MIT | **Adopt (landing only)** | Smooth scrolling that makes parallax feel continuous. Off under reduced motion. Always through our duration and easing tokens, always with `useReducedMotion`. |
| **Magic UI** | MIT | **Cherry-pick 2** | `NumberTicker` (totals and balances tween, section 4) and `BlurFade` restyled as an 8px fade-and-rise without blur (the one portal load entrance). Possibly `ScrollProgress` as a 2px reading spine on the landing page. |
| **TailGrids** | MIT | **Skip** | Built on React Aria Components, overlaps shadcn almost 1:1. Origin UI covers its date and time fields. |
| **React Bits** | MIT + Commons Clause | **Skip** | Nearly all items are cursor effects, WebGL backgrounds, glows and text distortions that `design.md` section 0 and 4 ban. License also forbids selling the components. |
| **Eldora UI** | MIT | **Skip** | Text animations, device and browser frames, globes and shiny buttons: all on the banned list. |
| **Thinking Gods** component briefs, Veloria and Solenne references | Prompts and reference pages | **Adapted (landing only)** | Expanded Cards, Card Folder, Flick Cards, Send Hello and Focus Reveal rebuilt from their briefs on Motion and our tokens; the section index and hero composition from Veloria; layout ideas from Solenne. Glows, sheens and iridescence dropped. |

Rules for anything copied in:
1. Strip default colors, radii, shadows and fonts; map to our tokens. Shadcn's stock look (zinc greys, border plus shadow cards, default radius) is itself a template tell.
2. Remove `transition-all`, `hover:scale`, `animate-pulse` and any glow or gradient the source ships with.
3. Keep the accessibility behavior (Radix focus management, keyboard handling) untouched.
4. Record origin and license in a header comment on each file.
- **Formatting:** dates as *14 Mar 2027*, date-times as *14 Mar 2027, 17:00*, money as *$1,240.00*, nights as *7 nights*.
- **Date entry:** the mockup uses native `date` and `datetime-local` inputs, which show the browser's locale format (mm/dd/yyyy, 12-hour in US Chrome). Every entered value is echoed underneath in the house format. In the real app, swap in the Origin UI date-time picker (8.1) so entry matches display.
- **Data states:** the mockup's data is synchronous, so loading and error states are not reachable on live screens. `LoadingRows` and `ErrorState` (`components/domain/states.tsx`, shown on `#/design-system`) are the patterns to wire to each API call. Empty states are live on every list.
- **Destructive actions:** run at once with an Undo toast (`components/ui/undo.ts`); cancellations that need a reason use a dialog.
- **Clickable rows:** the row is clickable for the mouse, and its first cell holds a real button or link (`RowAction`) for keyboard users.
- **Sortable right-aligned columns** put the sort icon before the label so the label stays flush with the numbers.
- **Landing media:** the hero video, its poster and the photos live in `public/media` and are copied next to `index.html` on build (`scripts/publish-pages.mjs` also copies them to `docs/media`). Swap files there and update `landing-media.ts`; keep the video under 2 MB and photos around 100 to 150 KB.

---

## 9. Review process (every screen, before a review gate)

Audit first, then fix in this order, finishing each pass across the whole screen:

1. **Spacing:** 4px grid, equal things equal, grouping by space, aligned columns.
2. **Color:** neutrals from the ramp, three text roles, one accent, no gradients or glows.
3. **Icons:** lucide only, one size and stroke, color of their text role.
4. **Copy:** specific, no hype, no exclamation marks, no trailing periods on labels, plausible data.
5. **Type:** families and scale from section 2, weights 400 to 600, sentence case.
6. **Layout:** app proportions, one primary action, composed first screen.
7. **Details:** nested radii, tables, stats, states, focus rings.
8. **Visuals:** moments present and real, no filler.
9. **Motion:** only what explains, tokens only, reduced motion works.

Then run the checklist:

- [ ] Floor (section 0) has zero violations
- [ ] All control states drawn
- [ ] Loading, empty, error and full states exist for every data region
- [ ] Figures tabular and formatted one way
- [ ] Keyboard path works end to end
- [ ] Contrast verified
- [ ] Template test passed: swap the brand name and the screen no longer fits
- [ ] Hallmark's `sloplint` run on the built page, every FAIL fixed

---

*Practices adapted from Hallmark (Nutlope), unslop (Damir Sokolovsky, CC BY 4.0), Astryx (Meta) and 21st MCP (21st.dev).*
