# CARE Cruise UI mockup

Interactive, high-fidelity UI mockup of the **CARE (Cruise Anytime Recreation Excellence)** booking system for NYU CS-GY-6083 (Part 2). It covers the public site, sign-in, three staff roles and the passenger portal, built in React 19 and Tailwind CSS v4 on mock data shaped like the Part 1 `AK_` schema, so a developer can lift screens and components straight into the real app.

- **Live:** [krishan101.github.io/CARE-Cruise-UI-Mockup](https://krishan101.github.io/CARE-Cruise-UI-Mockup/)
- **Every screen at a glance:** [screen index](https://krishan101.github.io/CARE-Cruise-UI-Mockup/screen-index.html) (thumbnail, route and account to sign in as)

Status: complete on demo data. The real Part 1 sample rows replace `src/mock/data.ts` when the SQL file arrives.

## Run it

- **No install:** open `dist/index.html` in Chrome, Edge or Safari, with the `media/` folder beside it.
- **Develop:**
  ```bash
  npm install
  npm run dev      # local dev server
  npm run build    # rebuilds dist/ and the GitHub Pages copy in docs/
  ```

Desktop only (1280 to 1920px wide), light mode.

## Demo accounts

Password `care2027` for all of them.

| Account | Role | Sees |
|---|---|---|
| `maya.brooks` | Admin | Accounts, catalogs, ships and ship builder, plus everything below |
| `daniel.ortiz` | Trips and bookings | Trips, itinerary editor, cabin pricing, plus booking screens |
| `priya.raman` | Bookings only | Booking dashboard, passengers, new booking wizard, groups, check-in |
| `anika.patel@example.com` | Passenger | Portal with two voyages (trip switcher in the header) |

After signing in, the dashed **Mockup: view as** control in the top bar switches roles without signing out. Edits live in memory until you reload.

First sign-in and error cases: `sam.whitfield` (password `Temp-2026`) and `chidi.okafor@example.com` (password `14021992`) must set a new password; `jon.amari` is a turned-off account.

## What's in it

- **Public:** landing page (video hero, pinned voyage route, stateroom cards, deck plan with boarding pass, venue cards, packages, agent form), sign in, forced password change.
- **Admin:** dashboard, staff accounts, passenger logins, catalogs (ports, stateroom types, entertainment, packages), ships and ship builder.
- **Trip planner:** trips, itinerary editor, cabin pricing on the deck plan, trip cancellation.
- **Booking desk:** dashboard, passengers, 9-step booking wizard, group workspace (members, cabins and occupancy, packages, entertainment, payments, statement), check-in.
- **Passenger portal:** my voyage, cabin, packages and dining, entertainment, statement, profile.
- **Style guide:** every token, control and state at `#/design-system`.

## Docs

| File | For |
|---|---|
| [docs/design.md](docs/design.md) | The design system: tokens, components and states, landing interactions (5.8), screen rules, accessibility, developer notes |
| [docs/direction.md](docs/direction.md) | Creative direction: character, voice, imagery, motion |
| [docs/deck-style-guide.md](docs/deck-style-guide.md) | Design practices in one page, with hex values and card patterns for slides |
| [docs/db-assumptions.md](docs/db-assumptions.md) | Columns the UI needs that the schema lacks, rules to enforce, derived values, roles |
| [docs/plan.md](docs/plan.md) | Original scope, decisions, screen list and flows |
| [docs/checklist.md](docs/checklist.md) | Build phases and what each delivered |
| [brand/logo/README.md](brand/logo/README.md) | Logo files and usage |

## Where things are

```
src/design-system/       tokens.css (Tailwind @theme), motion.css
src/components/ui/       controls (Radix, adapted from shadcn/ui)
src/components/domain/   route line, deck map, itinerary, bed meter, states
src/components/booking/  occupancy board, package matrix, statement, passenger drawer
src/components/marketing/  landing pieces (focus reveal, expanded cards, flick cards, boarding folder, send hello)
src/pages/               public, staff (admin, planner, booking), portal, system
src/mock/                schema types, provisional data, in-memory store
src/lib/                 derived values, business rules and permissions, formatting
public/media/            hero video and landing photos
```

## Credits

Components adapted from shadcn/ui and Origin UI (MIT); Motion and Lenis (MIT); landing pieces adapted from Thinking Gods briefs and the Veloria and Solenne references. Design practices from Hallmark, unslop and Astryx. Hero footage by Andre Palitot (Pexels), edited to remove the ship's branding; stateroom and venue photos generated with Gemini.
