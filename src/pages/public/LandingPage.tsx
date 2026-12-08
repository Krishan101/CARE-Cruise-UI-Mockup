// Public marketing page. Expressive by decision: a looping ship video behind the hero with a focus-reveal headline,
// the pinned voyage scroll, expanding stateroom cards, a deck map that opens a boarding pass, a flickable deck of
// onboard venues, and a contact sheet with a send animation, plus a numbered section index. Interactive pieces are
// adapted from the Thinking Gods briefs and the Veloria reference, rebuilt on our tokens and Motion. Every effect
// falls back to a complete static page under prefers-reduced-motion (design.md 4.2).
import * as React from "react";
import { Link } from "react-router";
import Lenis from "lenis";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowRight, Minus, Pause, Play, Plus } from "lucide-react";
import * as db from "@/mock/data";
import { segmentsOf, tripSummary, portName, ship as shipOf, stateroomType } from "@/lib/derive";
import { date as fmtDate, dateRange, money, nights as fmtNights, time } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/domain/logo";
import { RouteLine, routeFromTrip } from "@/components/domain/route-line";
import { DeckMap, type DeckCabin } from "@/components/domain/deck-map";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { TODAY_ISO } from "@/lib/format";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Reveal } from "@/components/marketing/reveal";
import { FocusReveal } from "@/components/marketing/focus-reveal";
import { ExpandedCards } from "@/components/marketing/expanded-cards";
import { FlickCards } from "@/components/marketing/flick-cards";
import { BoardingFolder } from "@/components/marketing/boarding-folder";
import { SendHello } from "@/components/marketing/send-hello";
import { SectionIndex } from "@/components/marketing/section-index";
import { HERO_POSTER, HERO_VIDEO, STATEROOM_PHOTOS, VENUE_PHOTOS } from "@/components/marketing/landing-media";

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
  // A cabin held from the deck map pre-fills the agent form
  const [agentNote, setAgentNote] = React.useState("");
  return (
    <div className="bg-harbor text-ink">
      <a href="#main" onClick={(e) => { e.preventDefault(); scrollToId("main"); }} className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-(--z-tooltip) focus:rounded-sm focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
      <SiteNav />
      <SectionIndex sections={SECTIONS} onJump={scrollToId} />
      <main id="main">
        <Hero />
        <VoyageScroll />
        <Upcoming />
        <Staterooms />
        <DeckPreview onHold={(note) => { setAgentNote(note); scrollToId("agent"); }} />
        <Onboard />
        <Packages />
        <AgentSheet note={agentNote} />
      </main>
    </div>
  );
}

// ---------- nav ----------
const navLinks: [string, string][] = [["voyages", "Voyages"], ["staterooms", "Staterooms"], ["cabin", "Pick a cabin"], ["onboard", "Onboard"], ["packages", "Packages"]];
const SECTIONS: [string, string][] = [["top", "Home"], ["voyages", "The route"], ["upcoming", "Voyages"], ["staterooms", "Staterooms"], ["cabin", "Pick a cabin"], ["onboard", "Onboard"], ["packages", "Packages"], ["agent", "Talk to us"]];
function SiteNav() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = React.useState(false);
  const [dark, setDark] = React.useState(false);
  useMotionValueEvent(scrollY, "change", (v) => { setSolid(v > window.innerHeight - 80); setDark(v > 16); });
  return (
    <header className={cn("fixed inset-x-0 top-0 z-(--z-sticky-nav) transition-[background-color,border-color] duration-(--dur-long) ease-out",
      solid ? "border-b border-rule bg-harbor" : dark ? "border-b border-harbor-line bg-navy-900" : "border-b border-transparent bg-transparent")}>
      <div className="mx-auto flex h-16 max-w-site items-center gap-10 px-10">
        <Link to="/"><Logo size="sm" variant={solid ? "navy" : "white"} /><span className="sr-only">, home</span></Link>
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

// ---------- hero: the ship video ----------
function Hero() {
  const ref = React.useRef<HTMLElement>(null);
  const video = React.useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = React.useState(!reduce);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // The video drifts slower than the page and the copy fades as you leave the hero (transform and opacity only)
  const yVideo = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "18%"]);
  const scaleVideo = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.04, 1.14]);
  const copyOut = useTransform(scrollYProgress, [0, 0.45], reduce ? [1, 1] : [1, 0]);
  const yCopy = useTransform(scrollYProgress, [0, 0.45], reduce ? ["0px", "0px"] : ["0px", "-60px"]);
  // Play only while the hero is on screen, and only if the visitor has not paused it
  React.useEffect(() => {
    const v = video.current; if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && playing) v.play().catch(() => setPlaying(false)); else v.pause(); }, { threshold: 0.1 });
    io.observe(v); return () => io.disconnect();
  }, [playing]);
  const toggle = () => { const v = video.current; if (!v) return; if (playing) { v.pause(); setPlaying(false); } else { v.play().catch(() => undefined); setPlaying(true); } };

  const next = onSale.map((tr) => ({ tr, s: tripSummary(tr.tripId) })).sort((x, y) => (x.s.startDate ?? "").localeCompare(y.s.startDate ?? ""))[0];
  const from = next ? minPrice(next.tr.tripId) : undefined;
  const daysOut = next?.s.startDate ? dayDiff(TODAY_ISO, next.s.startDate) : undefined;
  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-navy-900">
      <motion.div style={{ y: yVideo, scale: scaleVideo }} className="absolute inset-0 -z-20" aria-hidden>
        <video ref={video} className="size-full object-cover" src={HERO_VIDEO} poster={HERO_POSTER} muted loop playsInline preload="auto" autoPlay={!reduce} />
      </motion.div>
      {/* Navy scrims: top and left for the copy, bottom for the departure card */}
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-navy-900 via-navy-900/40 to-transparent" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy-900/70 via-transparent to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-linear-to-t from-navy-900/80 to-transparent" aria-hidden />

      <motion.div style={{ opacity: copyOut, y: yCopy }} className="mx-auto flex w-full max-w-site flex-1 flex-col px-10 pt-32 pb-10">
        <div className="max-w-3xl">
          <FocusReveal id="hero-title" text="Every voyage, plotted port by port" className="font-display text-display text-harbor" />
          <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <p className="mt-6 max-w-lg text-lead text-mist">Caribbean and Alaska cruises, booked with an agent who knows the ship.</p>
            <div className="mt-8 flex gap-3">
              <Button size="xl" variant="brass" onClick={() => scrollToId("agent")}>Talk to a booking agent</Button>
              <Button size="xl" variant="on-navy" onClick={() => scrollToId("voyages")}>See voyages<ArrowRight aria-hidden /></Button>
            </div>
          </motion.div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-10 pt-10">
          <div className="flex items-center gap-4">
            <button type="button" onClick={toggle} aria-label={playing ? "Pause the video" : "Play the video"}
              className="inline-flex size-10 items-center justify-center rounded-full border border-harbor-line text-harbor transition-colors duration-(--dur-short) hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass">
              {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
            </button>
            <button type="button" onClick={() => scrollToId("voyages")} className="inline-flex items-center gap-2 text-sm text-mist hover:text-harbor">
              <ArrowDown className="size-4" aria-hidden />Scroll to set sail
            </button>
          </div>
          {next ? (
            <article className="w-96 rounded-lg border border-harbor-line bg-navy-900 p-6 text-harbor shadow-overlay">
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm text-mist">Next departure</p>
                {daysOut != null ? <p className="text-sm text-mist tabular-nums">in {daysOut} days</p> : null}
              </div>
              <p className="mt-1 font-display text-h3">{next.tr.tripName}</p>
              <p className="text-base text-mist tabular-nums">{shipOf(next.tr.shipId).shipName}, {dateRange(next.s.startDate, next.s.endDate)}</p>
              <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-harbor-line pt-4 text-sm">
                <div><dt className="text-mist">Nights</dt><dd className="text-lg tabular-nums">{next.s.nights}</dd></div>
                <div><dt className="text-mist">Ports</dt><dd className="text-lg tabular-nums">{segmentsOf(next.tr.tripId).length}</dd></div>
                <div><dt className="text-mist">From</dt><dd className="text-lg text-brass tabular-nums">{from ? money(from) : "Ask"}</dd></div>
              </dl>
              <p className="mt-1 text-xs text-mist">Cabin price per night</p>
            </article>
          ) : null}
        </div>
      </motion.div>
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
  return (
    <section id="upcoming" aria-labelledby="up-title" className="bg-harbor pt-0 pb-32">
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

// ---------- staterooms: expanding cards ----------
function Staterooms() {
  const items = db.stateroomTypes.map((t) => {
    const from = minPrice(FEATURED, t.stateroomTypeId);
    return {
      id: t.stateroomTypeId, title: t.typeName, image: STATEROOM_PHOTOS[t.stateroomTypeId], alt: `${t.typeName} stateroom`,
      kicker: `${t.sizeSqft} sq ft`,
      facts: [["Beds", String(t.numBeds)], ["Baths", String(t.numBathrooms)], ["Balcony", t.numBalconies ? String(t.numBalconies) : "None"]] as [string, string][],
      note: from ? <>From <span className="font-medium text-brass tabular-nums">{money(from)}</span> a night</> : "Price on request",
    };
  });
  return (
    <section id="staterooms" aria-labelledby="st-title" className="bg-navy-900 py-32 text-harbor">
      <div className="mx-auto max-w-site px-10">
        <div className="max-w-2xl">
          <Reveal><h2 id="st-title" className="font-display text-h2">Seven ways to sleep aboard</h2></Reveal>
          <Reveal delay={0.05}><p className="mt-4 max-w-xl text-body text-mist">Point at a stateroom to open it. Every bed counts a guest aged 5 or over; children under 5 share.</p></Reveal>
        </div>
        <Reveal delay={0.1} className="mt-12"><ExpandedCards items={items} label="Stateroom types" /></Reveal>
      </div>
    </section>
  );
}

// ---------- pick a cabin: the deck map opens a boarding pass ----------
const DECKS = [...new Set(db.staterooms.filter((r) => r.shipId === 1).map((r) => r.deckNumber))].sort((x, y) => x - y);
function DeckPreview({ onHold }: { onHold: (note: string) => void }) {
  const [deck, setDeck] = React.useState(DECKS.includes(9) ? 9 : DECKS[0]);
  const [picked, setPicked] = React.useState<number | null>(null);
  const trip = db.trips.find((x) => x.tripId === FEATURED)!;
  const s = tripSummary(FEATURED);
  const segs = segmentsOf(FEATURED);
  const booked = new Set(db.stateroomBookings.filter((b) => b.tripId === FEATURED && b.status === "ACTIVE").map((b) => b.stateroomId));
  const prices = new Map(db.tripStaterooms.filter((p) => p.tripId === FEATURED).map((p) => [p.stateroomId, p]));
  const cabins: DeckCabin[] = db.staterooms.filter((r) => r.shipId === 1 && r.deckNumber === deck).map((room) => ({
    room, status: room.stateroomId === picked ? "selected" : booked.has(room.stateroomId) ? "booked" : prices.has(room.stateroomId) ? "available" : "unpriced",
    price: prices.get(room.stateroomId)?.pricePerNightUsd, extra: prices.get(room.stateroomId)?.extraPricePerPaxNight,
  }));
  const room = picked != null ? db.staterooms.find((r) => r.stateroomId === picked) : undefined;
  const type = room ? stateroomType(room.stateroomTypeId) : undefined;
  const price = room ? prices.get(room.stateroomId) : undefined;
  const first = segs[0], last = segs[segs.length - 1];
  return (
    <section id="cabin" aria-labelledby="deck-title" className="bg-harbor py-32">
      <div className="mx-auto max-w-site px-10">
        <div className="max-w-2xl">
          <Reveal><h2 id="deck-title" className="font-display text-h2 text-ink">Pick your cabin on the deck plan</h2></Reveal>
          <Reveal delay={0.05}><p className="mt-4 max-w-xl text-body text-ink-2">Forward cabins cost the least and the right side the most. Choose an open cabin and its boarding pass opens beside the plan.</p></Reveal>
        </div>
        <div className="mt-12 grid grid-cols-12 items-start gap-8">
          <Reveal delay={0.1} className="col-span-8 rounded-lg border border-rule bg-surface p-8 shadow-card">
            <div role="tablist" aria-label="Deck" className="mb-6 inline-flex gap-1 rounded-sm bg-paper-2 p-1">
              {DECKS.map((d) => (
                <button key={d} type="button" role="tab" aria-selected={d === deck} onClick={() => setDeck(d)}
                  className={cn("h-8 rounded-xs px-3 text-base whitespace-nowrap transition-colors duration-(--dur-short)", d === deck ? "bg-surface text-ink shadow-card" : "text-ink-2 hover:text-ink")}>Deck {d}</button>
              ))}
            </div>
            <DeckMap cabins={cabins} surface="portal" onToggle={(id) => setPicked((p) => (p === id ? null : id))} selectedLabel="Your pick"
              title={<p className="text-md font-medium text-ink">Deck {deck}, {shipOf(1).shipName}, {trip.tripName} prices</p>} />
          </Reveal>
          <Reveal delay={0.15} className="col-span-4">
            <BoardingFolder open={!!room} label={`Boarding pass, ${trip.tripName}`}
              empty={<p className="text-base text-mist">Choose any open cabin on the plan. Its boarding pass opens here.</p>}>
              {room && type ? (
                <div className="flex h-full flex-col rounded-md bg-harbor p-5 text-ink">
                  <div className="flex items-center justify-between"><Logo size="sm" variant="navy" /><span className="text-sm text-muted">Boarding pass</span></div>
                  <div className="mt-4 border-t border-dashed border-rule-strong pt-4">
                    <p className="text-sm text-muted">Cabin</p>
                    <p className="font-mono text-2xl text-ink">{room.cabinNumber}</p>
                    <p className="mt-1 font-display text-h3 text-ink">{type.typeName}</p>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                    <div><dt className="text-muted">Deck and side</dt><dd className="text-ink">{room.deckNumber}, {room.location.toLowerCase()}</dd></div>
                    <div><dt className="text-muted">Beds</dt><dd className="text-ink tabular-nums">{type.numBeds}</dd></div>
                    <div><dt className="text-muted">Embark</dt><dd className="text-ink tabular-nums">{portName(first.portId)}, {fmtDate(s.startDate).replace(/ \d{4}$/, "")}</dd></div>
                    <div><dt className="text-muted">Return</dt><dd className="text-ink tabular-nums">{portName(last.portId)}, {fmtDate(s.endDate).replace(/ \d{4}$/, "")}</dd></div>
                  </dl>
                  <div className="mt-auto flex items-end justify-between border-t border-dashed border-rule-strong pt-4">
                    <div><p className="text-sm text-muted">{fmtNights(s.nights)} at {price ? money(price.pricePerNightUsd) : "a price on request"}</p>
                      <p className="text-xl font-medium text-ink tabular-nums">{price ? money(price.pricePerNightUsd * s.nights) : "Ask an agent"}</p></div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="primary" className="flex-1" onClick={() => onHold(`I would like cabin ${room.cabinNumber} (${type.typeName}, deck ${room.deckNumber}) on the ${trip.tripName}.`)}>Ask an agent to hold it</Button>
                    <Button variant="ghost" onClick={() => setPicked(null)}>Clear</Button>
                  </div>
                </div>
              ) : <div />}
            </BoardingFolder>
          </Reveal>
        </div>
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
  const unitDeck = (name: string) => {
    const e = ents.find((x) => x.entertainmentName === name);
    const u = e && db.entertainmentUnits.find((x) => x.shipId === 1 && x.entertainmentId === e.entertainmentId);
    return u ? `Deck ${u.floorNumber}` : undefined;
  };
  const rest = (name: string) => venues.find((v) => v.restaurantName === name);
  const ent = (name: string) => ents.find((e) => e.entertainmentName === name);
  const fee = (name: string) => { const e = ent(name); return e ? (e.feeUsd ? `${money(e.feeUsd)} a guest` : "Included") : undefined; };
  const venueCards = [
    { id: "dining", title: "Trattoria", meta: rest("Trattoria") ? `Deck ${rest("Trattoria")!.floorNumber}, Italian` : undefined, detail: rest("Trattoria") ? hours(rest("Trattoria")!.openTime, rest("Trattoria")!.closeTime) : undefined, image: VENUE_PHOTOS.dining },
    { id: "pool", title: "Outdoor pool", meta: unitDeck("Outdoor pool"), detail: fee("Outdoor pool"), image: VENUE_PHOTOS.pool },
    { id: "theatre", title: "Theater", meta: unitDeck("Theater"), detail: fee("Theater"), image: VENUE_PHOTOS.theatre },
    { id: "spa", title: "Spa", meta: unitDeck("Spa"), detail: fee("Spa"), image: VENUE_PHOTOS.spa },
    { id: "bar", title: "Lido Bar", meta: rest("Lido Bar") ? `Deck ${rest("Lido Bar")!.floorNumber}, poolside` : undefined, detail: rest("Lido Bar") ? hours(rest("Lido Bar")!.openTime, rest("Lido Bar")!.closeTime) : undefined, image: VENUE_PHOTOS.bar },
    { id: "kids", title: "Kids club", meta: unitDeck("Kids club"), detail: fee("Kids club"), image: VENUE_PHOTOS.kids },
  ];
  return (
    <section id="onboard" aria-labelledby="ob-title" className="bg-harbor py-32">
      <div className="mx-auto max-w-site px-10">
        <div className="max-w-2xl">
          <Reveal><h2 id="ob-title" className="font-display text-h2 text-ink">Between ports</h2></Reveal>
          <Reveal delay={0.05}><p className="mt-4 max-w-xl text-body text-ink-2">The ship has {(nWords[venues.length] ?? String(venues.length)).toLowerCase()} restaurants and bars, and {(nWords[ents.length] ?? String(ents.length)).toLowerCase()} things to do at sea. Flick through a few here; the full list is below.</p></Reveal>
        </div>
        {/* The fanned deck needs the full width; the venue lists sit below it */}
        <Reveal className="mx-auto mt-12 max-w-4xl"><FlickCards cards={venueCards} label="Venues on board" actionLabel="Ask about it" onAction={() => scrollToId("agent")} /></Reveal>
        <div className="mt-16 grid grid-cols-12 gap-10">
          <div className="col-span-10 col-start-2 grid grid-cols-2 gap-16">
            <Reveal>
              <h3 className="text-md font-medium text-ink">Dining</h3>
              <ul className="mt-3 list-none border-t border-rule p-0">
                {venues.map((v) => (
                  <li key={v.restaurantId} className="border-b border-rule py-2.5">
                    <div className="flex items-baseline justify-between gap-3"><span className="text-base text-ink">{v.restaurantName}</span><span className="text-sm text-muted tabular-nums">Deck {v.floorNumber}</span></div>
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
        <div className="max-w-2xl">
          <Reveal><h2 id="pk-title" className="font-display text-h2 text-ink">Packages for the whole voyage</h2></Reveal>
          <Reveal delay={0.05}><p className="mt-4 max-w-xl text-body text-ink-2">Bought per guest aged 5 or over, for every night of the trip. Your portal shows which venues each one opens.</p></Reveal>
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

// ---------- agent sheet: rises over the page, with the footer inside (Veloria reference) ----------
function AgentSheet({ note }: { note: string }) {
  const reduce = useReducedMotion();
  const [message, setMessage] = React.useState(note);
  const [guests, setGuests] = React.useState(2);
  React.useEffect(() => { if (note) setMessage(note); }, [note]);
  const [paused, setPaused] = React.useState(false);
  const names = [...new Set(db.ports.map((p) => p.city))];
  const row = names.map((n) => <span key={n} className="font-display text-h2 text-brass">{n}</span>);
  return (
    <section id="agent" aria-labelledby="ag-title" className="bg-paper-2 px-6 pt-8">
      <motion.div initial={reduce ? false : { y: 96 }} whileInView={{ y: 0 }} viewport={{ once: true, amount: 0.05 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-t-lg bg-navy-900 text-harbor shadow-overlay">
        <div className="mx-auto grid max-w-site grid-cols-12 gap-10 px-10 pt-24 pb-20">
          <div className="col-span-5">
            <h2 id="ag-title" className="font-display text-h2">Talk to a CARE booking agent</h2>
            <p className="mt-4 text-body text-mist">Tell us the voyage and who is sailing. An agent books your cabins, then sends a portal login to the group lead.</p>
            <dl className="mt-10 grid gap-5 border-t border-harbor-line pt-6 text-base">
              <div><dt className="text-sm text-mist">Phone</dt><dd><span className="fill-slot border-harbor-line text-mist" data-fill="agent-phone">Phone number to be announced</span></dd></div>
              <div><dt className="text-sm text-mist">Hours</dt><dd><span className="fill-slot border-harbor-line text-mist" data-fill="agent-hours">Opening hours to be announced</span></dd></div>
            </dl>
          </div>
          <form data-endpoint="" onSubmit={(e) => e.preventDefault()} className="col-span-6 col-start-7 grid grid-cols-2 gap-x-4 gap-y-2 [&_label]:text-mist [&_label_span]:text-mist">
            <Field id="c-name" label="Your name"><Input name="name" autoComplete="name" className="border-harbor-line bg-navy-800 text-harbor" /></Field>
            <Field id="c-guests" label="Guests sailing"><GuestStepper value={guests} onChange={setGuests} /></Field>
            <Field id="c-voyage" label="Voyage" className="col-span-2">
              <Select name="voyage" defaultValue={String(FEATURED)}>
                <SelectTrigger id="c-voyage" className="border-harbor-line bg-navy-800 text-harbor"><SelectValue /></SelectTrigger>
                <SelectContent>{onSale.map((t) => <SelectItem key={t.tripId} value={String(t.tripId)}>{t.tripName}, {dateRange(tripSummary(t.tripId).startDate, tripSummary(t.tripId).endDate).replace(/ \d{4}$/, "")}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="c-msg" label="Anything we should know" optional className="col-span-2"><Textarea name="message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ages of children, cabin preferences, accessibility needs" className="border-harbor-line bg-navy-800 text-harbor placeholder:text-mist" /></Field>
            <div className="col-span-2 mt-2">
              <SendHello label="Your email" placeholder="Your email, then send"
                onSend={(email) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : "Enter an email like name@example.com.")} />
            </div>
          </form>
        </div>

        <div className="marquee relative overflow-hidden border-y border-harbor-line py-8" data-paused={paused}>
          <div className="marquee-track flex w-max gap-16 pr-16" aria-hidden>{row}{row}</div>
          {/* With reduced motion the names stand still, so there is nothing to pause */}
          <div className="absolute inset-y-0 right-0 flex items-center border-l border-harbor-line bg-navy-900 pr-10 pl-6 motion-reduce:hidden">
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play port names" : "Pause port names"}
              className="inline-flex size-9 items-center justify-center rounded-full border border-harbor-line text-mist hover:text-harbor">
              {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
          </div>
          <p className="sr-only">Ports CARE sails to: {names.join(", ")}</p>
        </div>

        <footer className="mx-auto grid max-w-site grid-cols-12 gap-10 px-10 py-16">
          <div className="col-span-4">
            <Logo variant="white" />
            <p className="mt-4 max-w-card text-base text-mist">Cruise Anytime Recreation Excellence. Voyages across the Caribbean, Mexico, Canada and Alaska.</p>
          </div>
          <nav aria-label="Footer" className="col-span-2 col-start-7">
            <p className="text-sm text-mist">Explore</p>
            <ul className="mt-3 list-none space-y-2 p-0">{navLinks.map(([id, label]) => <li key={id}><button type="button" onClick={() => scrollToId(id)} className="text-base text-harbor hover:text-white">{label}</button></li>)}</ul>
          </nav>
          <div className="col-span-2">
            <p className="text-sm text-mist">Account</p>
            <ul className="mt-3 list-none space-y-2 p-0">
              <li><Link to="/login" className="text-base text-harbor hover:text-white">Guest sign in</Link></li>
              <li><Link to="/login" className="text-base text-harbor hover:text-white">Staff sign in</Link></li>
            </ul>
          </div>
          <div className="col-span-2">
            <p className="text-sm text-mist">Booking</p>
            <ul className="mt-3 list-none space-y-2 p-0"><li><button type="button" onClick={() => scrollToId("agent")} className="text-base text-harbor hover:text-white">Talk to an agent</button></li></ul>
          </div>
        </footer>
        <div className="mx-auto max-w-site px-10"><p className="border-t border-harbor-line py-6 text-sm text-mist">© 2026 CARE Cruise. Sample voyages and prices for the UI mockup. Hero footage from Pexels, edited.</p></div>
      </motion.div>
    </section>
  );
}

/** Guests sailing: minus and plus around the count (typing still works). Takes its id from Field, for the label. */
function GuestStepper({ id, value, onChange }: { id?: string; value: number; onChange: (n: number) => void }) {
  const step = "inline-flex size-9 shrink-0 items-center justify-center rounded-sm text-harbor transition-colors duration-(--dur-short) hover:bg-navy-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass disabled:cursor-not-allowed disabled:text-mist disabled:hover:bg-transparent";
  return (
    <div className="flex h-9 items-center rounded-sm border border-harbor-line bg-navy-800 has-[input:focus]:outline-2 has-[input:focus]:outline-offset-2 has-[input:focus]:outline-brass">
      <button type="button" aria-label="One fewer guest" disabled={value <= 1} onClick={() => onChange(Math.max(1, value - 1))} className={step}><Minus className="size-4" aria-hidden /></button>
      <input id={id} name="guests" inputMode="numeric" value={value}
        onChange={(e) => { const v = parseInt(e.target.value.replace(/\D/g, ""), 10); onChange(Number.isNaN(v) ? 1 : Math.max(1, v)); }}
        className="h-full min-w-0 flex-1 bg-transparent text-center text-base text-harbor tabular-nums focus:outline-none" />
      <button type="button" aria-label="One more guest" onClick={() => onChange(value + 1)} className={step}><Plus className="size-4" aria-hidden /></button>
    </div>
  );
}
