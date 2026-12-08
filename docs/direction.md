# CARE Cruise: Direction

The creative brief. It decides **why** things look the way they do. `design.md` holds the exact values. When the two disagree, fix `design.md` to match this file, or change this file on purpose.

**Status:** Approved 7 Dec 2026; updated 8 Dec 2026 to match the landing page as built.
**Built from:** our locked decisions in `plan.md`, plus practices taken from four references (credited at the end).

---

## 1. The five lines

| Line | Answer |
|---|---|
| **Product** | A booking system that lets cruise staff plan voyages, sell cabins and manage guest groups, and lets passengers see their whole voyage in one place. |
| **Character** | Composed, exact, quietly warm. |
| **World** | The chart room and the deck plan: nautical charts, plotted routes, cabin grids, brass instruments, harbor light at dawn. |
| **Moments** | (1) The plotted route of a voyage, drawn like a line on a sea chart. (2) The deck map, where every cabin shows its location and status. |
| **Signature** | **The route line.** A thin plotted line with port marks and night counts. It belongs to the product because every trip *is* an ordered list of port calls (`AK_TRIP_SEGMENT`). It appears wherever a voyage is shown, and nowhere else. |

Banned words for describing this product: clean, modern, sleek, minimal, premium, seamless, luxury experience. If a line of copy or a design choice can only be defended with one of those words, it is not specific enough.

---

## 2. How the direction plays per surface

The world stays the same everywhere. How loud it gets changes with how long people stay on the screen.

| Surface | Who / how long | Posture | What carries the richness |
|---|---|---|---|
| **Landing page** | Visitors, a few minutes | **Committed.** Deep navy carries 30 to 60% of the surface. Brass is the single accent. | The hero video, one scroll sequence along an itinerary, and hands-on previews (stateroom cards, deck plan with boarding pass, venue cards). |
| **Passenger portal** | Guests, short visits | **Restrained, warm.** Harbor-white ground, navy ink, brass accent used rarely. | The voyage route and the trip countdown. |
| **Staff app** (admin, planner, booking desk) | Employees, hours per day | **Restrained, neutral.** Near-grey ground tinted very slightly cool, navy for primary actions, one functional accent (sea blue) for selection and focus. No brass in the chrome. | The deck map and the itinerary timeline. Everything else stays quiet. |

Rule from unslop: **the chrome is quiet, the content is rich.** Sidebars, buttons, borders and labels never carry color or effects. Color and detail go into the moments only.

---

## 3. Where we are steering away from the obvious

Our approved direction (navy, brass, ivory, serif) sits close to a look that every AI model reaches for: cream paper, a high-contrast serif, and a warm clay accent. To keep it ours:

- **No cream or beige paper.** The light ground is a cool harbor white, tinted toward the sea, not toward parchment.
- **Navy is a field, not just ink.** The landing page uses navy as a real surface, which most templated "luxury" pages never do.
- **Brass is a signal, not decoration.** It marks the one action, the selected cabin, the current port. It never fills a background, a gradient or a border.
- **The serif is chosen for the chart room**, not for "elegance". A sturdy roman serif with good figures, not a fashion-magazine Didone. It appears in large headlines only.
- **No "luxury" props:** no gold foil, no script fonts, no wave or anchor clipart, no compass-rose ornaments, no paper grain.

Template test for every screen: replace "CARE Cruise" with another cruise line's name. If the screen still fits, push harder on the route line, the real ports, the real cabin data and the copy.

---

## 4. Voice

Write the way an experienced booking agent talks across a counter: specific, calm, helpful, never selling.

- Headlines name a real thing: a port, a ship, a number of nights, a cabin. Example: *Seven nights, Miami to Cozumel and back*. Not *Your dream vacation awaits*.
- Staff screens name the context, not the person. *Trip: Caribbean Loop, March 2027*. Not *Welcome back, Krishan!*
- No exclamation marks. No hype words (unlock, seamless, supercharge, magic, journey, elevate, curated).
- No invented proof. No testimonials, review stars, "50,000 happy guests" or partner logos unless they are real and given to us. Missing facts appear as clearly marked fill-in slots.
- Errors say what happened and what to do: *This cabin sleeps 2 guests aged 5 or over. Move one guest to another cabin or book a larger cabin.*
- Sentence case everywhere. No tracked uppercase labels, no eyebrow labels above headings.
- No em or en dashes in interface copy.

---

## 5. Imagery

- **Show the product, not a mood board.** Below the hero the page shows real-looking product: the route of each voyage, built in code from sample data, a live deck plan with a boarding pass, and the packages a guest can buy.
- **Hero (final, 7 Dec 2026):** a looping aerial video of a cruise ship at sea (stock footage with the ship's name and funnel colours removed) under a navy scrim, with a pause control. It replaced the planned three-layer photo parallax.
- **Photography only where the subject is physical:** cabins and venues. Seven stateroom photos and six venue photos, generated and cropped (`docs/image-prompts.md`). At most one photo-led section in a row.
- **No drawn illustrations, blobs, orbs, glowing grids, 3D renders or stock "happy couple on deck" scenes.**
- **Inside the app, no decorative images at all.** Empty states use one line of text and one action, or a small line icon.

---

## 6. Motion character

**Landing: expressive, cinematic, scroll-driven. Portal: gently alive. Staff app: calm.** On the landing page, motion tells the story of a voyage: you scroll, the ship sails. Everywhere, motion has a job; nothing moves just to fill space.

**Parallax is a deliberate exception** to the Hallmark and unslop rules (decided 7 Dec 2026). It is kept honest by tying every layer to the voyage idea and by the guardrails in `design.md` section 4.2.

| Surface | What moves |
|---|---|
| **Landing** | (1) **Hero:** the video drifts slower than the page and the headline sharpens word by word once on load (focus reveal). (2) **Voyage scroll:** a pinned section where scrolling sails the ship along the itinerary; each port call slides in, the route advances, the night counter ticks. (3) **Section reveals:** each section rises in once as it enters. (4) **Staterooms:** a rail of slivers that opens into a full card on hover or focus. (5) **Pick a cabin:** choosing a cabin on the deck plan opens a folder and raises its boarding pass. (6) **Between ports:** a fanned deck of venue cards you can flick, drag or step through. (7) **Agent form:** the email pill sends as a paper plane. (8) A slow, pausable port-name marquee in brass. Smooth scrolling on the landing page only. Every piece is specified in `design.md` section 5.8. |
| **Portal** | A fade-and-rise on load, the route line drawing in, the countdown ticking, light parallax on the voyage header image. |
| **Staff app** | State changes only: drawers, menus, toasts, rows entering and leaving, guests moving between cabins, the bed meter filling, totals updating. 120 to 220ms. No load or scroll animations. |

Still out on every surface: custom cursors, cursor trails, glows, sparkles, pulsing dots, bouncy springs on controls, WebGL backgrounds, text scramble or glitch effects.

---

## 7. Logo direction

- Horizontal lockup: mark on the left, wordmark on the right.
- **Mark (chosen 7 Dec 2026): Cradle.** A three-deck cruise ship held in a curve that is both a wave and cupped hands; the center porthole is a heart. One flat color. A simplified version (no portholes, heavier strokes) is used at favicon sizes. Files and usage rules in `brand/logo/README.md`.
- **Wordmark:** "CARE" in Castoro with +0.03em tracking, "Cruise" smaller in Hanken Grotesk Medium. Text is outlined in all logo files.
- No gradient, no glow, no sparkle, no rounded app-icon tile.
- Versions: navy on light, white on navy, brass on navy (landing only), mark-only favicon.

---

## 8. What success looks like

- Someone fluent in booking software trusts the staff app at once. It feels like a sharp tool, not a demo.
- A passenger can find their cabin, their packages and what they owe in under ten seconds.
- The landing page could not belong to any other cruise line, because it shows CARE's real ports, ships and cabin types.
- Nothing on any screen reads as machine-made: no glows, no purple gradients, no emoji, no uppercase tracked labels, no fake stats.

---

## 9. References and credit

- **Hallmark** (Nutlope/hallmark): the fixed rules ("the Floor"), the list of looks every model defaults to, app-screen rules, the type, color, motion and copy limits, the single scroll-pattern rule.
- **unslop** (heydamir/unslop, by Damir Sokolovsky, CC BY 4.0): the five-line direction, quiet chrome with rich moments, the nine-pass review order, the signs-of-slop audit, starter token values.
- **Astryx** (meta/astryx): system structure. Foundations, components and patterns as three layers; theming through CSS custom properties; consistent prop names; one guide that serves humans and AI.
- **21st MCP** (21st-dev/magic-mcp): optional source of React + Tailwind component starting points, always re-styled to our tokens.
- **Landing interactions:** Thinking Gods component briefs (Expanded Cards, Card Folder, Flick Cards, Send Hello, Focus Reveal), and the Veloria and Solenne reference pages, all rebuilt on our tokens.
- **Component and motion libraries:** shadcn/ui (foundation), Origin UI (patterns), Motion (animation engine), Magic UI (two pieces). Evaluation and reasons for skipping TailGrids, React Bits and Eldora UI are in `design.md` section 8.1.
