// RouteLine: the CARE signature. A voyage plotted like a line on a sea chart (direction.md section 1).
// Ports sit at positions proportional to time, so long sea days read as long gaps.
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { segmentsOf, portName } from "@/lib/derive";
import { date as fmtDate } from "@/lib/format";

export interface RouteStop { name: string; at?: string; label?: string }

export function routeFromTrip(tripId: number): RouteStop[] {
  return segmentsOf(tripId).map((s) => ({ name: portName(s.portId), at: s.arrivalDatetime ?? s.departureDatetime }));
}

const dayDiff = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86_400_000);

type Variant = "inline" | "card" | "hero";
interface Props {
  stops: RouteStop[];
  variant?: Variant;
  draw?: boolean;
  tone?: "light" | "navy";
  /** Highlight the stop at this index (current port, selected call). */
  current?: number;
  className?: string;
}

export function RouteLine({ stops, variant = "card", draw = true, tone = "light", current, className }: Props) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(1000);
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width || 1000));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const animateIn = draw && !reduce;
  const n = stops.length;
  if (n < 2) return null;

  const times = stops.map((s) => (s.at ? Date.parse(s.at) : NaN));
  const timed = times.every((t) => !Number.isNaN(t)) && times[n - 1] > times[0];
  const xs = stops.map((_, i) => (timed ? (times[i] - times[0]) / (times[n - 1] - times[0]) : i / (n - 1)));

  const W = 1000;
  const H = variant === "hero" ? 160 : variant === "card" ? 44 : 16;
  const padX = variant === "inline" ? 6 : 14;
  const px = (x: number) => padX + x * (W - padX * 2);
  // Hero: a gentle plotted swell. Card and inline: a straight course.
  const py = (i: number) => (variant === "hero" ? H / 2 + Math.sin((xs[i] * 2.2 + 0.15) * Math.PI) * (H * 0.28) : variant === "card" ? 14 : H / 2);
  const pts = stops.map((_, i) => [px(xs[i]), py(i)] as const);
  const d = variant === "hero"
    ? pts.reduce((acc, [x, y], i) => {
        if (i === 0) return `M${x},${y}`;
        const [x0, y0] = pts[i - 1]; const mx = (x0 + x) / 2;
        return `${acc} C${mx},${y0} ${mx},${y} ${x},${y}`;
      }, "")
    : `M${pts[0][0]},${pts[0][1]} L${pts[n - 1][0]},${pts[n - 1][1]}`;

  const ink = tone === "navy" ? "var(--color-brass)" : "var(--color-navy-700)";
  const faint = tone === "navy" ? "var(--color-harbor-line)" : "var(--color-rule-strong)";
  const labelCls = tone === "navy" ? "text-harbor" : "text-ink";
  const metaCls = tone === "navy" ? "text-mist" : "text-muted";
  const stroke = variant === "hero" ? 2 : 1.5;

  const nightsBetween = stops.slice(1).map((s, i) => (stops[i].at && s.at ? dayDiff(stops[i].at!, s.at) : null));

  return (
    <figure ref={box} className={cn("relative w-full", className)} aria-label={`Route: ${stops.map((s) => s.name).join(", ")}`}>
      <div className="relative" style={{ aspectRatio: variant === "inline" ? undefined : `${W} / ${H}`, height: variant === "inline" ? 16 : undefined }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
          <path d={d} fill="none" stroke={faint} strokeWidth={stroke} strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
          <motion.path
            d={d} fill="none" stroke={ink} strokeWidth={stroke} vectorEffect="non-scaling-stroke" strokeLinecap="round"
            initial={animateIn ? { pathLength: 0 } : false}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: variant === "hero" ? 1.4 : 0.8, ease: [0.65, 0, 0.35, 1] }}
          />
        </svg>
        {/* Port marks are HTML so they stay round under a non-uniform SVG scale */}
        {pts.map(([x, y], i) => {
          const end = i === 0 || i === n - 1;
          const isCurrent = current === i;
          const size = variant === "inline" ? 6 : variant === "hero" ? 12 : 9;
          return (
            <motion.span
              key={i}
              className="absolute rounded-full"
              style={{
                left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2,
                background: end || isCurrent ? ink : tone === "navy" ? "var(--color-navy-900)" : "var(--color-surface)",
                boxShadow: `0 0 0 ${variant === "inline" ? 1.5 : 2}px ${ink}`,
              }}
              initial={animateIn ? { opacity: 0, scale: 0.4 } : false}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: animateIn ? (xs[i] * (variant === "hero" ? 1.4 : 0.8)) : 0, duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            />
          );
        })}
      </div>

      {variant !== "inline" ? (() => {
        // Labels that would collide with the previous one drop to a second row. Extents are estimated from the
        // label’s length (names and dates), so long names such as "Fort Lauderdale" are spaced by their width.
        const charW = variant === "hero" ? 8.6 : 7.6;
        const gap = 14;
        const lastEnd = [-Infinity, -Infinity];
        // In narrow spaces (side panels), label only the first and last port; the marks still show every call.
        const narrow = width < 320;
        const rows = xs.map((x, i) => {
          if (narrow) return i === 0 || i === n - 1 ? 0 : -1;
          const px = x * Math.max(width, 200);
          const w = Math.max(stops[i].name.length, 6) * charW;
          const [a, b] = i === 0 ? [px, px + w] : i === n - 1 ? [px - w, px] : [px - w / 2, px + w / 2];
          const r = a >= lastEnd[0] + gap ? 0 : 1;
          lastEnd[r] = b;
          return r;
        });
        const rowH = variant === "hero" ? 44 : 36;
        const used = Math.max(...rows) + 1;
        return (
          <div className="relative mt-2" style={{ height: used * rowH }}>
            {stops.map((s, i) => {
              if (rows[i] < 0) return null;
              const left = (pts[i][0] / W) * 100;
              const align = i === 0 ? "translate-x-0 text-left" : i === n - 1 ? "-translate-x-full text-right" : "-translate-x-1/2 text-center";
              return (
                <div key={i} className={cn("absolute whitespace-nowrap", align)} style={{ left: `${left}%`, top: rows[i] * rowH }}>
                  <div className={cn(variant === "hero" ? "text-md" : "text-sm", "font-medium", labelCls, current === i && "underline decoration-2 underline-offset-4")}>{s.name}</div>
                  {s.at ? <div className={cn("text-xs tabular-nums", metaCls)}>{s.label ?? fmtDate(s.at).replace(/ \d{4}$/, "")}</div> : null}
                </div>
              );
            })}
          </div>
        );
      })() : null}

      {variant === "hero" ? (
        <div className="pointer-events-none absolute inset-x-0 top-0" style={{ aspectRatio: `${W} / ${H}` }} aria-hidden>
          {nightsBetween.map((nb, i) => {
            if (!nb || nb < 2) return null;
            const mid = (pts[i][0] + pts[i + 1][0]) / 2 / W;
            const yLow = Math.max(pts[i][1], pts[i + 1][1]) / H;
            return (
              <span key={i} className={cn("absolute -translate-x-1/2 text-xs tabular-nums whitespace-nowrap", metaCls)} style={{ left: `${mid * 100}%`, top: `calc(${yLow * 100}% + 12px)` }}>
                {nb} nights
              </span>
            );
          })}
        </div>
      ) : null}
    </figure>
  );
}
