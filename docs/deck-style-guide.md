# CARE Cruise: design practices and deck style guide

This is a one-file summary of the design practices behind the CARE Cruise UI mockup, plus how to carry them into a slide deck so the deck looks like the product. The full system is in `design.md` (values and rules) and `direction.md` (reasoning). Hex values below are converted from the OKLCH tokens in `src/design-system/tokens.css`.

---

## 1. Practices the mockup follows

### Direction
- **Five lines:** composed, exact, quietly warm. The world is the chart room and the deck plan: plotted routes, cabin grids, brass instruments, harbor light.
- **Signature motif: the route line.** A thin plotted line with port marks and night counts, used wherever a voyage is shown and nowhere else.
- **Quiet chrome, rich content.** Sidebars, buttons, borders and labels carry no colour or effects. Colour and detail go only into the moments: the route line, the deck plan, photos.
- **Three postures:** the landing page is committed (navy field, brass accent), the passenger portal is restrained and warm, and the staff app is restrained and neutral (no brass).
- **Template test:** swap "CARE Cruise" for another cruise line's name. If the screen still fits, it needs more real ports, ships, cabins and copy.

### The Floor (rules that are never waived)
1. Every colour, font, radius, shadow and timing comes from a token. No one-off values.
2. Never animate width, height or position properties; only transform and opacity. No `transition-all`.
3. Every interactive element has a visible focus ring that appears instantly.
4. Every animation has a reduced-motion fallback, and the page is complete without it.
5. No invented metrics, testimonials, ratings or partner logos.
6. No eyebrow labels and no tracked uppercase. Sentence case everywhere.
7. No gradients between hues, no gradient text, no glows, no coloured shadows. The only gradient allowed is a same-hue navy scrim over a photo.
8. One icon set (lucide), one size, one stroke. No emoji as icons.
9. No card inside a card.
10. No em or en dashes in copy. No exclamation marks.
11. Colour is never the only signal. Status always has a word or a shape as well.

### Quality checks that were run
- Nine-pass review of every screen at 1280, 1440 and 1920 px, in this order: spacing, colour, icons, copy, type, layout, details, visuals, motion.
- WCAG 2.2 AA contrast: 32 of 32 colour pairs pass (body text at least 4.5:1, UI parts at least 3:1).
- The axe-core accessibility checker reports zero violations on all 34 screens at three widths.
- A full keyboard path through every flow, including the deck plan, the occupancy drag and the itinerary reorder.
- Hallmark's sloplint run on every page, with every failure fixed.
- Every data region has loading, empty, error and full states.
- Landing scroll holds 60 fps.

---

## 2. Colour

### Core palette

| Role | Token | Hex | Use on slides |
|---|---|---|---|
| Navy field | `navy-900` | `#091A34` | Title, section-divider and closing slides; dark panels |
| Navy raised | `navy-800` | `#132948` | A card sitting on a navy slide |
| Navy primary | `navy-700` | `#1E3A64` | Primary buttons, key shapes, chart accent on light slides |
| Brass | `brass` | `#CFA25A` | The single accent on navy: one highlight, the current item, a key number |
| Brass ink | `brass-ink` | `#81561E` | Brass used as text or an icon on a light background |
| Harbor white | `harbor` | `#F2F8FC` | Default light slide background (cool, never cream) |
| Surface | `surface` | `#FCFFFF` | Cards on a harbor background |
| Paper | `paper` | `#F9FBFC` | Background for slides showing the staff app |
| Paper 2 | `paper-2` | `#F1F4F7` | Wells, table header band, quiet panels |
| Paper 3 | `paper-3` | `#E7EBEF` | Selected row, disabled fill |
| Sea | `sea` | `#036B9A` | Staff-app accent: links, selection, active tab |
| Focus | `focus` | `#007BCE` | Focus ring only |

### Text

| Role | Hex | On light | On navy |
|---|---|---|---|
| Primary text | `#111924` (ink) | Headlines, body | Use white `#FCFFFF` |
| Secondary text | `#464E58` (ink-2) | Paragraphs, descriptions | Use mist `#C7D2DE` |
| Muted text | `#60676F` (muted) | Captions, labels, icons | Use mist `#C7D2DE` |

Use only these three text roles.

### Lines
- Hairline divider on light: `#E7EAEB` (ink at 9%).
- Control border on light: `#8B9196` (ink at 48%).
- Outline on navy: `#667384` (harbor at 40%).

### Status (always paired with a word)

| Status | Strong | Soft background |
|---|---|---|
| Success | `#037441` | `#E0F5E6` |
| Warning | `#D0792A` (icons only, text stays ink) | `#FFEED9` |
| Danger | `#BD3838` | `#FFECE9` |
| Info | `#036B9A` | `#E6F4FE` |

### Deck plan locations (a sequential ramp that encodes price order)

| Forward (cheapest) | After | Left | Right (dearest) |
|---|---|---|---|
| `#CAE7F4` ink text | `#93C6E0` ink text | `#569BC1` ink text | `#236D99` white text |

### Colour ratios
- **Navy slides:** navy is 30 to 60% of the slide, with brass under 5% (one highlight per slide).
- **Light slides:** harbor or paper background, navy for one key shape, and at most one accent. Never use brass as a background, a fill or a border.
- **Charts:** one accent series (navy or sea on light, brass on navy) with everything else in neutral greys. Use several hues only when series must be told apart.

---

## 3. Typography

All three fonts are free on Google Fonts and available in Google Slides. For PowerPoint, install them first.

| Role | Font | Weights | Used for |
|---|---|---|---|
| Display serif | **Castoro** | Regular 400 only | Slide titles and big headlines only. Never labels, tables or numbers in tables. |
| UI and body | **Hanken Grotesk** | 400 and 500 (600 rarely, for one key figure) | Everything else |
| Mono | **JetBrains Mono** | 400 | Codes only: cabin numbers, booking and payment IDs, routes like `#/staff/trips` |

Fallbacks if the fonts are missing are Georgia for Castoro, Arial for Hanken Grotesk and Consolas for JetBrains Mono.

### Deck type scale (16:9, 13.33 x 7.5 in)

| Style | Font | Size | Line spacing | Notes |
|---|---|---|---|---|
| Hero title | Castoro | 54 to 66 pt | 1.05 | Title and closing slides, letter spacing -3% |
| Slide title | Castoro | 36 to 40 pt | 1.1 | Letter spacing -2%; balanced across lines |
| Card title | Hanken Grotesk 500 or Castoro | 20 to 24 pt | 1.25 | Castoro for landing-style cards, Grotesk for app-style cards |
| Lead sentence | Hanken Grotesk 400 | 20 pt | 1.5 | One sentence under the title |
| Body | Hanken Grotesk 400 | 16 to 18 pt | 1.5 | 45 to 70 characters per line |
| Label or caption | Hanken Grotesk 400 or 500 | 12 to 14 pt | 1.4 | Muted colour, sentence case |
| Big number | Hanken Grotesk 500 | 40 to 60 pt | 1.0 | Tabular figures, label underneath |

Rules:
- Only two weights carry the hierarchy (400 and 500). Hierarchy comes from size and colour, not bold. No italics for emphasis.
- Sentence case for every title, label and button. No ALL CAPS and no letter-spaced labels.
- Numbers that are compared (money, counts, nights) use tabular figures and right-align in tables.

---

## 4. Space, shape and depth

### Spacing (4 px grid)
Use only these steps: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128.
- **Inside a card:** 24 to 32 px padding.
- **Between related items:** 8 to 12. **Between groups:** 24. **Between sections of a slide:** 48 to 64.
- Space inside a group is always smaller than space between groups.
- **Slide margins:** 64 px (about 0.67 in) at 1920 x 1080. Keep a fixed left edge for titles on every slide.

### Corner radius (concentric: an inner radius equals the outer radius minus the padding)

| Radius | Use |
|---|---|
| 4 px | Tags, small chips, cabin cells |
| 8 px | Buttons, inputs, small images |
| 12 px | Cards, photo cards |
| 16 px | Large panels, dialogs, the navy agent panel |
| Full pill | Status tags only |

In PowerPoint, a rounded rectangle with an adjustment of about 6 to 8% looks like 12 px on a card about 4 in wide. Not everything is a pill.

### Depth ladder (climb only as far as needed)
Whitespace, then a hairline, then a tinted well, then a card.
- **Card shadow:** `0 1px 2px` at ink 6%. Very faint. Use a border **or** a shadow, never both.
- **Floating layer shadow** (menus, dialogs, a highlighted screenshot): `0 12px 32px` at ink 14%. In PowerPoint, that is an outer shadow with 14% transparency-inverse, 32 pt blur, 12 pt distance, at 90°.
- No coloured shadows and no glows.

---

## 5. Card and component patterns for slides

These match components in the mockup, so screenshots and slide cards sit together.

| Pattern | Build it as | Where it appears in the product |
|---|---|---|
| **Content card** | Surface `#FCFFFF` on harbor, 12 px radius, 1 px hairline `#E7EAEB` or the faint card shadow, 24 to 32 px padding; card title in Grotesk 500, body in ink-2 | Portal cards, form cards |
| **Navy card** | `navy-800` on a `navy-900` slide, 12 to 16 px radius, no border, white title, mist body, one brass detail at most | Next-departure card on the hero, agent panel |
| **Stat card** | Label (muted, 12 to 14 pt) above a big figure (Grotesk 500, 40+ pt, tabular), then a comparison line ("12 of 40 cabins, 30%"). No icon tiles, sparklines or trend arrows. | Admin and booking dashboards |
| **Photo card** | Photo with 12 px radius, a navy scrim from the bottom (same hue, about 0 to 70% navy-900) behind white text, title in Castoro | Stateroom cards, venue cards |
| **Stateroom rail** | A row of tall slivers with one opened card (about 44% of the width) showing the photo, beds, size and "From $" price | Landing staterooms section |
| **Boarding pass** | Harbor card inside a navy folder, a dashed divider, the cabin number large in mono, facts in a two-column grid | Landing deck plan |
| **Route line** | A thin 1.5 px navy or brass line with small circle port marks, port names below in 12 to 14 pt, nights between ports as small labels; embark and disembark marks distinct | Everywhere a voyage appears |
| **Status tag** | Pill, soft background plus strong text colour, always with a word (Active, On sale, Cancelled, Locked) | Tables, headers |
| **Table** | Horizontal hairlines only, no outer border or zebra stripes, header in muted 12 to 14 pt sentence case, text left, numbers right in tabular figures | All staff list pages |
| **Section header** | Castoro title with its one-sentence intro directly beneath, left aligned. Never push the intro to the far right. | Every landing section |
| **Button** | Primary: navy-700 fill, white text, 8 px radius. On navy: brass fill with navy-900 text. One filled primary per slide. | All screens |

### Card don'ts
- Don't put a card inside a card.
- Don't put a white card on a tinted slide and then add another tint inside it.
- Don't use icon tiles (an icon in a coloured square) as decoration.
- Don't mix border and shadow on the same card.
- Don't use different radii on cards of the same kind.

---

## 6. Icons, imagery and media

- **Icons:** lucide only, one size (16 to 24 px on slides, the same size throughout), 1.5 stroke, coloured to match the text beside them (ink-2 or muted, white or mist on navy).
- **Logo files** (in `brand/logo/`):
  - `logo-horizontal-navy.svg` for light slides
  - `logo-horizontal-white.svg` and `logo-horizontal-brass-on-navy.svg` for navy slides
  - `mark-*.svg` for small placements
- **Logo rules:** keep clear space around the logo. Never recolour it, add effects to it or place it on a busy photo without a scrim.
- **Photos** (in `public/media/photos/`): 7 staterooms and 6 venues.
  - Stateroom photos are 16:9 with the subject in the left half; venue photos are portrait.
  - Show one photo-led slide at a time and don't fill every slide with photos.
- **Hero video:** `public/media/hero.mp4` (8 s loop) and its still `hero-poster.jpg`. These work well behind the title slide with a navy scrim.
- **Screenshots:** all 37 screens at 1440 x 900 are in `docs/screens/`.
  - Place them in a 12 px rounded frame with the floating-layer shadow, on harbor or paper.
  - Show them at their real ratio; don't crop the app chrome halfway.
- **Never use:** stock "happy couple on deck" photos, 3D renders, blobs or orbs, glowing grids, wave or anchor clipart, compass roses, gold foil or paper textures.

---

## 7. Motion (for slide transitions and builds)

The product's motion is calm and purposeful, so the deck should be too.
- **Transitions:** Fade or a subtle Push, 0.4 s. Use the same transition on every slide.
- **Builds:** fade-and-rise (a 16 to 24 px rise) for items as they appear, 0.4 to 0.6 s with an ease-out curve, at most one build sequence per slide.
- **Never use:** bounce, spin, zoom-in-from-nothing, flying text, typewriter, sparkle or "morph everything".
- A good showcase for motion is a short screen recording of the landing page: the voyage scroll, the stateroom rail, the boarding pass and the venue cards.

---

## 8. Voice and copy

- Write like an experienced booking agent at a counter: specific, calm and helpful, never selling.
- **Titles name a real thing.** For example, "Seven nights, Miami to Cozumel and back" or "Pick a cabin on the deck plan", not "Your dream vacation awaits" or "Features".
- **Avoid number formulas** like "Nine places to eat, eight ways to play"; they read as generated.
- **Banned words:** clean, modern, sleek, minimal, premium, seamless, luxury experience, unlock, supercharge, magic, journey, elevate, curated.
- **Punctuation:** no exclamation marks, no em or en dashes, and curly apostrophes and quotes (’ “ ”).
- **No invented numbers.** Every metric on a slide must come from the project (for example: 37 screens, 4 roles, 9-step booking wizard, 32 of 32 contrast pairs, zero axe violations).
- **Units and formats:** dates like 14 Mar 2027, money like $1,240.00, nights like 7 nights.

---

## 9. Accessibility on slides

- **Contrast:** at least 4.5:1 for body text and 3:1 for large text. Every pairing in this guide already meets that.
- **Colour plus a word:** status, legends and chart series never rely on colour alone.
- **Text size:** body text no smaller than 16 pt; captions no smaller than 12 pt.
- **Alt text:** add it to screenshots and photos.

---

## 10. Suggested deck structure (one idea per slide)

| # | Slide | Treatment |
|---|---|---|
| 1 | Title | Navy, hero video still with scrim, white or brass-on-navy logo, Castoro title |
| 2 | The problem and the users | Light, three short columns: staff planners, booking agents, passengers |
| 3 | Design direction | Light, the five lines plus the route line motif |
| 4 | Design system | Palette swatches, type specimen, radius and spacing scale |
| 5 | Landing page | Screenshot plus a short list of the interactive pieces |
| 6 to 9 | Admin, trip planner, booking desk, portal | One screenshot per slide in a frame, three callouts at most |
| 10 | Business rules in the UI | Table or cards: bed limit, age rules, one group per trip, ship lock |
| 11 | Accessibility and quality | Stat cards: 32 of 32 contrast, 0 axe violations, 3 widths, keyboard paths |
| 12 | Database hand-off | The columns the UI assumes (from `db-assumptions.md`) |
| 13 | Closing | Navy, live link and screen index link |

---

## 11. Checklist before you share the deck

- [ ] Only palette colours; brass used once per navy slide at most
- [ ] Castoro only for titles; Hanken Grotesk for everything else; no bold-heavy hierarchy
- [ ] Sentence case everywhere, no em dashes, no exclamation marks
- [ ] Card radius, padding and shadow identical across slides
- [ ] No card inside a card, no icon tiles, no gradients other than navy scrims on photos
- [ ] One accent and one primary action per slide
- [ ] Every number comes from the project
- [ ] Same transition on every slide, no bounce or zoom
- [ ] Logo version matches the background
