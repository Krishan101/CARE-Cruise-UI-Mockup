// Expanded Cards (adapted from the Thinking Gods brief): a rail of tall slivers; hovering or focusing one widens
// it into a full card and slides its neighbours aside. The width change runs through Motion's layout animation
// (transform based, design.md Floor 2) rather than a CSS width transition. The caption is laid out once at the
// open width (container units, no wrapping), so it never rewraps while the card grows; it fades in just after.
// The photo is anchored left at the open width too, so a closed sliver shows the left edge of the image (and the
// right edge of a generated image, where a watermark sits, is never shown). On touch, the open card cycles.
import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

export interface ExpandedItem { id: string | number; title: string; kicker?: string; facts?: [string, string][]; note?: React.ReactNode; image?: string; alt?: string }

const OPEN = 44; // percent of the rail
const EASE = [0.22, 1, 0.36, 1] as const;

export function ExpandedCards({ items, className, label }: { items: ExpandedItem[]; className?: string; label: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(0);
  const closed = (100 - OPEN) / (items.length - 1);
  // Touch screens have no hover: cycle the open card every 2.2s until the visitor taps one
  const [touched, setTouched] = React.useState(false);
  React.useEffect(() => {
    if (reduce || touched || !window.matchMedia("(hover: none)").matches) return;
    const id = window.setInterval(() => setOpen((o) => (o + 1) % items.length), 2200);
    return () => window.clearInterval(id);
  }, [reduce, touched, items.length]);

  return (
    <div role="list" aria-label={label} className={cn("@container flex h-136 gap-2", className)}>
      {items.map((it, i) => {
        const isOpen = i === open;
        return (
          <motion.div key={it.id} role="listitem" layout={!reduce} transition={{ duration: 0.62, ease: EASE }}
            style={{ width: `calc(${isOpen ? OPEN : closed}% - ${(0.5 * (items.length - 1)) / items.length}rem)`, borderRadius: 12 }}
            className={cn("relative shrink-0 grow-0 cursor-pointer overflow-hidden bg-navy-800 outline-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus")}
            tabIndex={0} aria-expanded={isOpen}
            onMouseEnter={() => setOpen(i)} onFocus={() => setOpen(i)} onClick={() => { setTouched(true); setOpen(i); }}>
            {/* Photo (or a tonal stand-in until photos arrive), fixed at the open width and anchored left */}
            <motion.div layout={!reduce} transition={{ duration: 0.62, ease: EASE }} className="absolute inset-y-0 left-0" style={{ width: `${OPEN}cqw` }}>
              {it.image
                ? <img src={it.image} alt={it.alt ?? ""} className={cn("size-full object-cover object-left transition-[filter] duration-(--dur-long)", isOpen ? "brightness-105" : "brightness-75")} />
                : <div className={cn("size-full", i % 2 ? "bg-navy-700" : "bg-navy-800")}></div>}
            </motion.div>
            {/* Bottom-up scrim keeps the caption legible on any photo */}
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-navy-900 to-transparent" aria-hidden />
            {/* Top-down scrim behind the closed label, so the number and name read on a bright ceiling */}
            <div className={cn("absolute inset-x-0 top-0 h-3/5 bg-linear-to-b from-navy-900 via-navy-900/70 to-transparent transition-opacity duration-(--dur-long)", isOpen ? "opacity-0" : "opacity-100")} aria-hidden />
            {/* Closed: index and a vertical name */}
            <motion.div layout={!reduce} transition={{ duration: 0.62, ease: EASE }} className={cn("absolute inset-x-0 top-0 flex flex-col items-center gap-3 pt-5 transition-opacity duration-(--dur-short)", isOpen ? "opacity-0" : "opacity-100")} aria-hidden={isOpen}>
              <span className="font-mono text-xs text-brass tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-base whitespace-nowrap text-harbor" style={{ writingMode: "vertical-rl" }}>{it.title}</span>
            </motion.div>
            {/* Open: the caption, laid out once at the open width */}
            <motion.div layout={!reduce} transition={{ duration: 0.62, ease: EASE }} className="absolute bottom-0 left-0 p-7" style={{ width: `${OPEN}cqw` }}>
              <div className={cn("transition-[opacity,transform] duration-(--dur-long) ease-out", isOpen ? "translate-y-0 opacity-100 delay-120" : "translate-y-1.5 opacity-0")}>
                {it.kicker ? <p className="text-sm text-mist">{it.kicker}</p> : null}
                <h3 className="mt-1 font-display text-h3 whitespace-nowrap text-harbor">{it.title}</h3>
                {it.facts ? (
                  <dl className="mt-4 flex gap-8 border-t border-harbor-line pt-4 text-sm whitespace-nowrap">
                    {it.facts.map(([k, v]) => <div key={k}><dt className="text-mist">{k}</dt><dd className="text-harbor tabular-nums">{v}</dd></div>)}
                  </dl>
                ) : null}
                {it.note ? <div className="mt-3 text-base whitespace-nowrap text-mist">{it.note}</div> : null}
              </div>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
