// Flick Cards (adapted from the Thinking Gods brief, built on Motion instead of GSAP): a fanned 3D deck. The
// front card can be dragged or flicked; it arcs out to one side and settles into the back of the deck while the
// others step forward. Arrow buttons, arrow keys and a slow autoplay (paused on hover or focus) also move it.
// No ambient glow behind the deck (design.md Floor 7). Reduced motion: instant changes, no autoplay.
import * as React from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface FlickCard { id: string | number; title: string; detail?: string; meta?: string; image?: string; alt?: string }

const EXPO = [0.16, 1, 0.3, 1] as const;
const AUTOPLAY_MS = 3200;

/** Signed distance from the front card, wrapping so the deck loops. */
const dist = (i: number, active: number, n: number) => {
  let d = (i - active) % n;
  if (d > n / 2) d -= n;
  if (d < -n / 2) d += n;
  return d;
};
function pose(d: number, w: number) {
  const a = Math.abs(d), s = Math.sign(d);
  return {
    x: s * Math.pow(a, 0.7) * w * 0.52,
    y: a * w * 0.015,
    z: -a * 150,
    rotateY: -s * Math.min(a, 3) * 20,
    rotateZ: s * a * 2.2,
    scale: 1 - a * 0.035,
    opacity: a > 3 ? 0 : 1,
  };
}

export function FlickCards({ cards, onAction, actionLabel, label }: { cards: FlickCard[]; onAction?: (c: FlickCard) => void; actionLabel?: string; label: string }) {
  const reduce = useReducedMotion();
  const n = cards.length;
  const [active, setActive] = React.useState(0);
  const [leaving, setLeaving] = React.useState<{ id: FlickCard["id"]; dir: 1 | -1 } | null>(null);
  const [paused, setPaused] = React.useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState(300);
  React.useLayoutEffect(() => {
    const el = cardRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.offsetWidth)); ro.observe(el); return () => ro.disconnect();
  }, []);

  const go = React.useCallback((dir: 1 | -1) => {
    setLeaving({ id: cards[active].id, dir });
    setActive((a) => (a + dir + n) % n);
  }, [active, cards, n]);

  React.useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => go(1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [reduce, paused, go]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const far = Math.abs(info.offset.x) > w * 0.22;
    const fast = Math.abs(info.velocity.x) > 500; // px per second (the brief's 0.5 px/ms)
    if (far || fast) go(info.offset.x < 0 ? 1 : -1);
  };

  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={label}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } }}>
      <div className="relative flex h-136 items-center justify-center" style={{ perspective: 1400 }}>
        {cards.map((c, i) => {
          const d = dist(i, active, n);
          const p = pose(d, w);
          const isFront = d === 0;
          const out = leaving?.id === c.id ? leaving.dir : 0;
          // The card that just left arcs out to the side first, then eases into its new slot at the back
          const animate = out && !reduce
            ? { x: [-out * w * 1.05, p.x], y: [-w * 0.06, p.y], z: [0, p.z], rotateZ: [-out * 14, p.rotateZ], rotateY: [out * 30, p.rotateY], scale: [0.96, p.scale], opacity: [1, p.opacity] }
            : p;
          const transition = reduce ? { duration: 0 }
            : out ? { duration: 1.06, times: [0.38, 1], ease: EXPO }
            : { duration: 0.95, ease: EXPO, delay: 0.03 * Math.abs(d) };
          return (
            <motion.div key={c.id} ref={i === 0 ? cardRef : undefined}
              className="absolute overflow-hidden rounded-lg bg-navy-800 shadow-overlay select-none"
              style={{ width: "clamp(220px, min(24vw, 46vh), 340px)", aspectRatio: "3 / 4.1", zIndex: 20 - Math.abs(d) * 2, transformStyle: "preserve-3d" }}
              animate={animate} transition={transition}
              onAnimationComplete={() => { if (out) setLeaving(null); }}
              drag={isFront && !reduce ? "x" : false} dragSnapToOrigin dragElastic={0.6} onDragEnd={onDragEnd}
              whileDrag={{ rotateZ: -4, cursor: "grabbing" }}
              aria-hidden={!isFront} aria-roledescription="slide" aria-label={`${i + 1} of ${n}: ${c.title}`}>
              {c.image
                ? <img src={c.image} alt={c.alt ?? ""} draggable={false} className="pointer-events-none size-full object-cover object-left" />
                : <div className={cn("size-full", i % 2 ? "bg-navy-700" : "bg-navy-800")}></div>}
              <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-navy-900 to-transparent" aria-hidden />
              {/* Back cards are shaded by distance */}
              <div className="pointer-events-none absolute inset-0 bg-navy-900 transition-opacity duration-(--dur-long)" style={{ opacity: isFront ? 0 : Math.min(0.18 + Math.abs(d) * 0.2, 0.8) }} aria-hidden />
              <div className={cn("absolute inset-x-0 bottom-0 p-6 transition-[opacity,transform] duration-(--dur-long) ease-out", isFront ? "translate-y-0 opacity-100 delay-150" : "translate-y-4 opacity-0")}>
                {c.meta ? <p className="text-sm text-mist">{c.meta}</p> : null}
                <h3 className="font-display text-h3 text-harbor">{c.title}</h3>
                {c.detail ? <p className="mt-1 text-base text-mist">{c.detail}</p> : null}
                {onAction ? (
                  <button type="button" tabIndex={isFront ? 0 : -1} onClick={() => onAction(c)}
                    className="mt-4 inline-flex h-10 items-center rounded-full bg-harbor px-5 text-sm font-medium text-navy-900 transition-colors duration-(--dur-short) hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass">
                    {actionLabel}
                  </button>
                ) : null}
              </div>
            </motion.div>
          );
        })}
      </div>
      <button type="button" onClick={() => go(-1)} aria-label="Previous" className="absolute top-1/2 left-0 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-rule-strong bg-surface text-ink-2 transition-colors duration-(--dur-short) hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"><ChevronLeft className="size-5" aria-hidden /></button>
      <button type="button" onClick={() => go(1)} aria-label="Next" className="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-rule-strong bg-surface text-ink-2 transition-colors duration-(--dur-short) hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"><ChevronRight className="size-5" aria-hidden /></button>
      <p className="sr-only" aria-live="polite">{cards[active].title}</p>
    </div>
  );
}
