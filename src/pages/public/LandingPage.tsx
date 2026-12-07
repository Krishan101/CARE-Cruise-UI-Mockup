// Public marketing page (Phase 4). Expressive by decision: parallax hero, pinned voyage scroll, scroll-linked
// stateroom strip, section reveals, pausable port marquee, Lenis smooth scroll. Every effect falls back to a
// complete static page under prefers-reduced-motion (design.md 4.2).
import * as React from "react";
import { Link } from "react-router";
import Lenis from "lenis";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Pause, Play } from "lucide-react";
import * as db from "@/mock/data";
import { segmentsOf, tripSummary, portName, ship as shipOf } from "@/lib/derive";
import { date as fmtDate, dateRange, money, nights as fmtNights, time } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/domain/logo";
import { RouteLine, routeFromTrip } from "@/components/domain/route-line";
import { DeckMap, type DeckCabin } from "@/components/domain/deck-map";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Reveal } from "@/components/marketing/reveal";
import { PhotoSlot } from "@/components/marketing/photo-slot";
import { ChartGrid } from "@/components/marketing/chart-grid";

// ---------- data derived for the page (no invented figures) ----------
const FEATURED = 1;
const onSale = db.trips.filter((t) => t.status === "ON_SALE");
const minPrice = (tripId: number, typeId?: number) => {
  const rows = db.tripStaterooms.filter((p) => p.tripId === tripId && (typeId == null || db.staterooms.find((s) => s.stateroomId === p.stateroomId)!.stateroomTypeId === typeId));
  return rows.length ? Math.min(...rows.map((r) => r.pricePerNightUsd)) : undefined;
};
const dayDiff = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86_400_000);

// ---------- smooth scroll ----------
declare global { interface Window { __lenis?: Lenis } }
function useLenis() {
  const reduce = useReducedMotion();
  React.useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ lerp: 0.1 });
    window.__lenis = lenis;
    let id = requestAnimationFrame(function raf(t) { lenis.raf(t); id = requestAnimationFrame(raf); });
    return () => { cancelAnimationFrame(id); lenis.destroy(); window.__lenis = undefined; };
  }, [reduce]);
}
function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -64 });
  else el.scrollIntoView({ behavior: "smooth" });
}

export function LandingPage() {
  useLenis();
  React.useEffect(() => { document.title = "CARE Cruise, voyages plotted port by port"; }, []);
  return (
    <div className="bg-harbor text-ink">
      <a href="#main" onClick={(e) => { e.preventDefault(); scrollToId("main"); }} className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-(--z-tooltip) focus:rounded-sm focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
      <SiteNav />
      <main id="main">
        <Hero />
        <VoyageScroll />
        <Upcoming />
        <Staterooms />
        <DeckPreview />
        <Onboard />
        <Packages />
        <AgentContact />
      </main>
      <Footer />
    </div>
  );
}

// ---------- nav ----------
const navLinks: [string, string][] = [["voyages", "Voyages"], ["staterooms", "Staterooms"], ["onboard", "Onboard"], ["packages", "Packages"]];
function SiteNav() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = React.useState(false);
  const [dark, setDark] = React.useState(false);
  useMotionValueEvent(scrollY, "change", (v) => { setSolid(v > window.innerHeight - 80); setDark(v > 16); });
  return (
    <header className={cn("fixed inset-x-0 top-0 z-(--z-sticky-nav) transition-[background-color,border-color] duration-(--dur-long) ease-out",
      solid ? "border-b border-rule bg-harbor" : dark ? "border-b border-harbor-line bg-navy-900" : "border-b border-transparent bg-transparent")}>
      <div className="mx-auto flex h-16 max-w-site items-center gap-10 px-10">
        <Link to="/" aria-label="CARE Cruise home"><Logo size="sm" variant={solid ? "navy" : "white"} /></Link>
        <nav aria-label="Main" className="flex gap-7">
          {navLinks.map(([id, label]) => (
            <button key={id} type="button" onClick={() => scrollToId(id)} className={cn("text-base transition-colors duration-(--dur-short)", solid ? "text-ink-2 hover:text-ink" : "text-mist hover:text-white")}>{label}</button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-6">
          <Link to="/login" className={cn("text-base transition-colors duration-(--dur-short)", solid ? "text-ink-2 hover:text-ink" : "text-mist hover:text-white")}>Sign in</Link>
          <Button size="md" variant={solid ? "primary" : "brass"} onClick={() => scrollToId("agent")}>Talk to an agent</Button>
        </div>
      </div>
    </header>
  );
}

// ---------- hero: three depth layers ----------
function Hero() {
  const ref = React.useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Background moves at 0.3 of page speed, horizon at 0.55, content at 1.0 (design.md 4.2 rule 3)
  const yGrid = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "70%"]);
  const yHorizon = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "45%"]);
  const t = tripSummary(FEATURED);
  const from = minPrice(FEATURED);
  return (
    <section ref={ref} aria-labelledby="hero-title" className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-navy-900">
      <motion.div style={{ y: yGrid }} className="absolute inset-0 -z-10"><ChartGrid className="size-full" /></motion.div>
      <motion.div style={{ y: yHorizon }} className="absolute inset-x-0 bottom-0 -z-10 h-1/2" aria-hidden>
        <div className="size-full bg-linear-to-b from-transparent to-navy-800" />
        {/* Swell lines closing toward the horizon */}
        <div className="absolute inset-0">
          {[0.06, 0.14, 0.25, 0.39, 0.56, 0.77].map((p) => <span key={p} className="absolute inset-x-0 h-px bg-harbor-line opacity-40" style={{ top: `${p * 100}%` }} />)}
        </div>
      </motion.div>

      <div className="mx-auto flex w-full max-w-site flex-1 flex-col px-10 pt-28 pb-6">
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="max-w-3xl">
          <h1 id="hero-title" className="font-display text-display text-harbor">Every voyage, plotted port by port</h1>
          <p className="mt-6 max-w-lg text-lead text-mist">Caribbean and Alaska cruises, booked with an agent who knows the ship.</p>
          <div className="mt-8 flex gap-3">
            <Button size="xl" variant="brass" onClick={() => scrollToId("agent")}>Talk to a booking agent</Button>
            <Button size="xl" variant="on-navy" onClick={() => scrollToId("voyages")}>See voyages<ArrowRight aria-hidden /></Button>
          </div>
        </motion.div>
        <div className="mt-auto pt-6">
          <div className="mb-2 flex items-baseline justify-between gap-6 border-t border-harbor-line pt-4">
            <p className="text-base text-harbor"><span className="font-medium">{db.trips.find((x) => x.tripId === FEATURED)!.tripName}</span><span className="text-mist">, {shipOf(1).shipName}, {dateRange(t.startDate, t.endDate)}</span></p>
            <p className="text-base text-mist tabular-nums">{fmtNights(t.nights)}{from ? `, cabins from ${money(from)} a night` : ""}</p>
          </div>
          <RouteLine stops={routeFromTrip(FEATURED)} variant="hero" tone="navy" />
        </div>
      </div>
    </section>
  );
}

// ---------- pinned voyage scroll ----------
function VoyageScroll() {
  const ref = React.useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const segs = segmentsOf(FEATURED);
  const stops = routeFromTrip(FEATURED);
  const t = tripSummary(FEATURED);
  const [idx, setIdx] = React.useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setIdx(Math.min(segs.length - 1, Math.max(0, Math.floor(v * segs.length * 0.999)))));
  const seg = segs[idx];
  const port = db.ports.find((p) => p.portId === seg.portId)!;
  const day = dayDiff(t.startDate!, seg.arrivalDatetime ?? seg.departureDatetime!) + 1;

  return (
    <section ref={ref} id="voyages" aria-labelledby="voyage-title" className={cn("relative bg-harbor", reduce && "py-32")} style={reduce ? undefined : { height: "300vh" }}>
      <div className={cn(!reduce && "sticky top-0 flex h-dvh items-center")}>
        <div className="mx-auto grid w-full max-w-site grid-cols-12 gap-10 px-10">
          <div className="col-span-4 flex flex-col">
            <h2 id="voyage-title" className="font-display text-h2 text-ink">Seven ports, one ship, eight nights</h2>
            <p className="mt-4 text-body text-ink-2">The Caribbean Loop leaves Miami at {t.startDate!.slice(11, 16)} on {fmtDate(t.startDate)} and is back on the morning of {fmtDate(t.endDate)}.</p>
            <ol className="mt-8 list-none border-t border-rule p-0">
              {segs.map((s, i) => (
                <li key={s.segmentSequence} className={cn("flex items-baseline justify-between border-b border-rule py-2.5 text-base transition-colors duration-(--dur-short)", !reduce && i === idx ? "text-ink" : "text-muted")}>
                  <span className={cn(!reduce && i === idx && "font-medium")}>{portName(s.portId)}</span>
                  <span className="font-mono text-xs tabular-nums">{fmtDate(s.arrivalDatetime ?? s.departureDatetime).replace(/ \d{4}$/, "")}</span>
                </li>
              ))}
            </ol>
            {!reduce ? <button type="button" onClick={() => scrollToId("upcoming")} className="mt-4 self-start text-sm text-sea underline-offset-4 hover:underline">Skip the voyage</button> : null}
          </div>
          <div className="col-span-8">
            <div className="rounded-lg bg-navy-900 px-10 pt-10 pb-8">
              {reduce ? null : (
                <div className="mb-8 flex items-end justify-between gap-6">
                  <div>
                    <motion.p key={port.portId + "-" + idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="font-display text-h2 text-harbor">{port.city}</motion.p>
                    <p className="text-base text-mist">{port.portName}, {port.country}</p>
                    <p className="mt-1 text-sm text-mist tabular-nums">Call {seg.segmentSequence} of {segs.length}</p>
                  </div>
                  <dl className="grid grid-cols-3 gap-8 text-right">
                    <div><dt className="text-sm text-mist">Day</dt><dd className="text-xl text-harbor tabular-nums">{day} of {t.nights + 1}</dd></div>
                    <div><dt className="text-sm text-mist">Arrives</dt><dd className="text-xl text-harbor tabular-nums">{seg.arrivalDatetime ? seg.arrivalDatetime.slice(11, 16) : "Boarding"}</dd></div>
                    <div><dt className="text-sm text-mist">Departs</dt><dd className="text-xl text-harbor tabular-nums">{seg.departureDatetime ? seg.departureDatetime.slice(11, 16) : "Home"}</dd></div>
                  </dl>
                </div>
              )}
              <RouteLine stops={stops} variant="hero" tone="navy" current={reduce ? undefined : idx} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- upcoming voyages ----------
function Upcoming() {
  // The pinned voyage section above ends with half a screen of its own space, so the top padding is small
  const reduce = useReducedMotion();
  return (
    <section id="upcoming" aria-labelledby="up-title" className={cn("bg-harbor pb-32", reduce ? "pt-32" : "pt-0")}>
      <div className="mx-auto max-w-site px-10">
        <Reveal><h2 id="up-title" className="font-display text-h2 text-ink">{onSale.length === 3 ? "Three" : onSale.length} voyages open for booking</h2></Reveal>
        <ul className="mt-12 list-none border-t border-rule p-0">
          {onSale.map((trip, i) => {
            const s = tripSummary(trip.tripId);
            const from = minPrice(trip.tripId);
            return (
              <Reveal as="li" key={trip.tripId} delay={i * 0.08} className="grid grid-cols-12 items-center gap-8 border-b border-rule py-10">
                <div className="col-span-3">
                  <h3 className="font-display text-h3 text-ink">{trip.tripName}</h3>
                  <p className="mt-1 text-base text-ink-2">{shipOf(trip.shipId).shipName}</p>
                  <p className="text-base text-ink-2 tabular-nums">{dateRange(s.startDate, s.endDate)}, {fmtNights(s.nights)}</p>
                </div>
                <div className="col-span-6"><RouteLine stops={routeFromTrip(trip.tripId)} variant="card" /></div>
                <div className="col-span-3 flex flex-col items-end gap-3 text-right">
                  {from ? <p className="text-base text-ink-2">Cabins from <span className="text-lg font-medium text-ink tabular-nums">{money(from)}</span> a night</p> : null}
                  <Button variant="secondary" onClick={() => scrollToId("agent")}>Ask about this voyage</Button>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// ---------- stateroom strip: scroll-linked horizontal ----------
function Staterooms() {
  const ref = React.useRef<HTMLElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [dist, setDist] = React.useState(0);
  React.useLayoutEffect(() => {
    const measure = () => { if (track.current) setDist(Math.max(0, track.current.scrollWidth - window.innerWidth + 80)); };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -dist]);
  const tones = ["navy", "sea", "navy", "sea", "navy", "sea", "navy"] as const;
  return (
    <section ref={ref} id="staterooms" aria-labelledby="st-title" className={cn("relative bg-navy-900 text-harbor", reduce && "py-32")} style={reduce ? undefined : { height: "240vh" }}>
      <div className={cn(!reduce && "sticky top-0 flex h-dvh flex-col justify-center overflow-hidden")}>
        <div className="mx-auto w-full max-w-site px-10">
          <div className="flex items-end justify-between gap-10">
            <h2 id="st-title" className="font-display text-h2">Seven ways to sleep aboard</h2>
            <p className="max-w-sm text-body text-mist">Every bed counts a guest aged 5 or over. Children under 5 share without needing one.</p>
          </div>
        </div>
        {/* The strip starts on the page container's left edge (the same gutter as the heading above) */}
        <motion.div ref={track} style={{ x: reduce ? 0 : x, paddingLeft: "max(calc((100vw - var(--container-site)) / 2 + 2.5rem), 2.5rem)" }} className={cn("mt-12 flex gap-6 pr-10", reduce ? "overflow-x-auto pb-4" : "w-max")}
          >
          {db.stateroomTypes.map((t, i) => {
            const from = minPrice(FEATURED, t.stateroomTypeId);
            return (
              <article key={t.stateroomTypeId} className="w-card shrink-0">
                <PhotoSlot label={t.typeName} tone={tones[i]} drift={false} className="aspect-4/3 rounded-md" />
                <h3 className="mt-5 font-display text-h3 text-harbor">{t.typeName}</h3>
                <dl className="mt-3 grid grid-cols-4 gap-3 border-t border-harbor-line pt-3 text-sm">
                  <div><dt className="text-mist">Size</dt><dd className="tabular-nums">{t.sizeSqft} sq ft</dd></div>
                  <div><dt className="text-mist">Beds</dt><dd className="tabular-nums">{t.numBeds}</dd></div>
                  <div><dt className="text-mist">Baths</dt><dd className="tabular-nums">{t.numBathrooms}</dd></div>
                  <div><dt className="text-mist">Balcony</dt><dd className="tabular-nums">{t.numBalconies || "None"}</dd></div>
                </dl>
                {from ? <p className="mt-3 text-base text-mist">From <span className="font-medium text-brass tabular-nums">{money(from)}</span> a night</p> : null}
              </article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

// ---------- deck map preview (the real product) ----------
function DeckPreview() {
  const booked = new Set(db.stateroomBookings.filter((b) => b.tripId === FEATURED && b.status === "ACTIVE").map((b) => b.stateroomId));
  const prices = new Map(db.tripStaterooms.filter((p) => p.tripId === FEATURED).map((p) => [p.stateroomId, p]));
  const cabins: DeckCabin[] = db.staterooms.filter((s) => s.shipId === 1 && s.deckNumber === 9).map((room) => ({
    room, status: booked.has(room.stateroomId) ? "booked" : "available", price: prices.get(room.stateroomId)?.pricePerNightUsd, extra: prices.get(room.stateroomId)?.extraPricePerPaxNight,
  }));
  return (
    <section aria-labelledby="deck-title" className="bg-harbor py-32">
      <div className="mx-auto max-w-site px-10">
        <div className="flex items-end justify-between gap-10">
          <Reveal><h2 id="deck-title" className="font-display text-h2 text-ink">Choose your side of the ship</h2></Reveal>
          <Reveal delay={0.05}><p className="max-w-md text-body text-ink-2">Forward cabins cost the least and the right side the most. Your agent books the exact cabin you point to.</p></Reveal>
        </div>
        <Reveal delay={0.1} className="mt-12 rounded-lg border border-rule bg-surface p-8 shadow-card">
          <DeckMap cabins={cabins} surface="portal" selectable={false} title={<p className="text-md font-medium text-ink">Deck 9, {shipOf(1).shipName}, Caribbean Loop prices</p>} />
        </Reveal>
      </div>
    </section>
  );
}

// ---------- onboard ----------
function Onboard() {
  const venues = db.restaurants.filter((r) => r.shipId === 1);
  const ents = db.entertainment;
  const nWords = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  const hours = (o: string, c: string) => (o === "00:00:00" && c === "23:59:59" ? "Open 24 hours" : `${time(o)} to ${time(c)}`);
  return (
    <section id="onboard" aria-labelledby="ob-title" className="bg-harbor pb-32">
      <div className="mx-auto max-w-site px-10">
        <Reveal><h2 id="ob-title" className="max-w-xl font-display text-h2 text-ink">{nWords[venues.length] ?? venues.length} places to eat, {(nWords[ents.length] ?? String(ents.length)).toLowerCase()} ways to play</h2></Reveal>
        <div className="mt-12 grid grid-cols-12 gap-10">
          <PhotoSlot label="Trattoria dining room, deck 6" tone="navy" className="col-span-5 min-h-136" />
          <div className="col-span-7 grid grid-cols-2 gap-10">
            <Reveal>
              <h3 className="text-md font-medium text-ink">Dining</h3>
              <ul className="mt-3 list-none border-t border-rule p-0">
                {venues.map((v) => (
                  <li key={v.restaurantId} className="border-b border-rule py-2.5">
                    <div className="flex items-baseline justify-between gap-3"><span className="text-base text-ink">{v.restaurantName}</span><span className="font-mono text-xs text-muted">Deck {v.floorNumber}</span></div>
                    <p className="text-sm text-ink-2">{[v.cuisine ?? v.servesDesc, hours(v.openTime, v.closeTime)].filter((x, i, a) => a.indexOf(x) === i).join(", ")}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-ink-2">Specialty restaurants and bars come with a dining or beverage package.</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h3 className="text-md font-medium text-ink">Entertainment</h3>
              <ul className="mt-3 list-none border-t border-rule p-0">
                {ents.map((e) => (
                  <li key={e.entertainmentId} className="flex items-baseline justify-between gap-3 border-b border-rule py-2.5">
                    <span className="text-base text-ink">{e.entertainmentName}</span>
                    <span className="text-sm text-ink-2 tabular-nums">{e.feeUsd ? money(e.feeUsd) : "Included"}{e.minAge ? `, ${e.minAge}+` : ""}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-ink-2">Reserve as a group. Fees, where they apply, are charged at check-in.</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- packages ----------
function Packages() {
  const cats = [["BEVERAGE", "Beverage"], ["INTERNET", "Internet"], ["DINING", "Dining"]] as const;
  return (
    <section id="packages" aria-labelledby="pk-title" className="bg-paper-2 py-32">
      <div className="mx-auto max-w-site px-10">
        <div className="flex items-end justify-between gap-10">
          <Reveal><h2 id="pk-title" className="font-display text-h2 text-ink">Packages for the whole voyage</h2></Reveal>
          <Reveal delay={0.05}><p className="max-w-md text-body text-ink-2">Bought per guest aged 5 or over, for every night of the trip. Your portal shows which venues each one opens.</p></Reveal>
        </div>
        <div className="mt-12 grid grid-cols-3 gap-6">
          {cats.map(([key, label], i) => (
            <Reveal key={key} delay={i * 0.08} className="rounded-lg bg-surface p-8 shadow-card">
              <h3 className="text-md font-medium text-ink">{label}</h3>
              <ul className="mt-4 list-none p-0">
                {db.packages.filter((p) => p.packageCategory === key).map((p) => (
                  <li key={p.packageId} className="border-t border-rule py-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-base text-ink">{p.packageName}</span>
                      <span className="text-base font-medium text-ink tabular-nums">{money(p.priceUsd)}</span>
                    </div>
                    <p className="text-sm text-muted">{p.pricingUnit === "PER_NIGHT" ? "Per guest, per night" : "Per guest, per voyage"}{p.minAge ? `, ages ${p.minAge} and over` : ""}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- agent contact (form posts nowhere yet, and says so) ----------
function AgentContact() {
  const [sent, setSent] = React.useState(false);
  return (
    <section id="agent" aria-labelledby="ag-title" className="bg-navy-900 py-32 text-harbor">
      <div className="mx-auto grid max-w-site grid-cols-12 gap-10 px-10">
        <Reveal className="col-span-5">
          <h2 id="ag-title" className="font-display text-h2">Talk to a CARE booking agent</h2>
          <p className="mt-4 text-body text-mist">Tell us the voyage and who is sailing. An agent books your cabins, then sends a portal login to the group lead.</p>
          <dl className="mt-10 grid gap-5 border-t border-harbor-line pt-6 text-base">
            <div><dt className="text-sm text-mist">Phone</dt><dd><span className="fill-slot border-harbor-line text-mist" data-fill="agent-phone">Phone number to be announced</span></dd></div>
            <div><dt className="text-sm text-mist">Hours</dt><dd><span className="fill-slot border-harbor-line text-mist" data-fill="agent-hours">Opening hours to be announced</span></dd></div>
          </dl>
        </Reveal>
        <Reveal delay={0.1} className="col-span-6 col-start-7 rounded-lg bg-surface p-8 text-ink">
          <form data-endpoint="" onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="grid grid-cols-2 gap-x-4 gap-y-2">
            <Field id="c-name" label="Your name"><Input name="name" autoComplete="name" required /></Field>
            <Field id="c-email" label="Email"><Input name="email" type="email" inputMode="email" autoComplete="email" required /></Field>
            <Field id="c-voyage" label="Voyage">
              <Select name="voyage" defaultValue={String(FEATURED)}>
                <SelectTrigger id="c-voyage"><SelectValue /></SelectTrigger>
                <SelectContent>{onSale.map((t) => <SelectItem key={t.tripId} value={String(t.tripId)}>{t.tripName}, {dateRange(tripSummary(t.tripId).startDate, tripSummary(t.tripId).endDate).replace(/ \d{4}$/, "")}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="c-guests" label="Guests sailing"><Input name="guests" type="number" inputMode="numeric" min={1} defaultValue={2} className="tabular-nums" /></Field>
            <Field id="c-msg" label="Anything we should know" optional className="col-span-2"><Textarea name="message" placeholder="Ages of children, cabin preferences, accessibility needs" /></Field>
            <div className="col-span-2 mt-2 flex items-center gap-4">
              <Button type="submit" size="lg" variant="primary">Send to an agent</Button>
              <p className="text-sm text-muted" aria-live="polite">{sent ? "This mockup does not send messages yet. Nothing was sent." : "An agent replies by email."}</p>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

// ---------- footer with pausable port marquee ----------
function Footer() {
  const [paused, setPaused] = React.useState(false);
  const names = [...new Set(db.ports.map((p) => p.city))];
  const row = names.map((n) => <span key={n} className="font-display text-h2 text-navy-700">{n}</span>);
  return (
    <footer className="bg-harbor">
      <div className="marquee relative overflow-hidden border-y border-rule py-8" data-paused={paused}>
        <div className="marquee-track flex w-max gap-16 pr-16" aria-hidden>{row}{row}</div>
        <div className="absolute inset-y-0 right-0 flex items-center border-l border-rule bg-harbor pr-10 pl-6">
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play port names" : "Pause port names"}
            className="inline-flex size-9 items-center justify-center rounded-full border border-rule-strong bg-surface text-ink-2 hover:text-ink">
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
        </div>
        <p className="sr-only">Ports CARE sails to: {names.join(", ")}</p>
      </div>
      <div className="mx-auto grid max-w-site grid-cols-12 gap-10 px-10 py-16">
        <div className="col-span-4">
          <Logo variant="navy" />
          <p className="mt-4 max-w-card text-base text-ink-2">Cruise Anytime Recreation Excellence. Voyages across the Caribbean, Mexico, Canada and Alaska.</p>
        </div>
        <nav aria-label="Footer" className="col-span-2 col-start-7">
          <p className="text-sm text-muted">Explore</p>
          <ul className="mt-3 list-none space-y-2 p-0">{navLinks.map(([id, label]) => <li key={id}><button type="button" onClick={() => scrollToId(id)} className="text-base text-ink-2 hover:text-ink">{label}</button></li>)}</ul>
        </nav>
        <div className="col-span-2">
          <p className="text-sm text-muted">Account</p>
          <ul className="mt-3 list-none space-y-2 p-0">
            <li><Link to="/login" className="text-base text-ink-2 hover:text-ink">Guest sign in</Link></li>
            <li><Link to="/login" className="text-base text-ink-2 hover:text-ink">Staff sign in</Link></li>
          </ul>
        </div>
        <div className="col-span-2">
          <p className="text-sm text-muted">Booking</p>
          <ul className="mt-3 list-none space-y-2 p-0"><li><button type="button" onClick={() => scrollToId("agent")} className="text-base text-ink-2 hover:text-ink">Talk to an agent</button></li></ul>
        </div>
      </div>
      <div className="mx-auto max-w-site px-10"><p className="border-t border-rule py-6 text-sm text-muted">© 2026 CARE Cruise. Sample voyages and prices for the UI mockup.</p></div>
    </footer>
  );
}
