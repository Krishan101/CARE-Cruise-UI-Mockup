// Focus Reveal (adapted from the Thinking Gods "Focus Reveal" brief): the headline starts soft, a camera-style
// focus frame travels word to word and each word sharpens as the frame covers it. Sharpness comes from geometry
// (how much of the word the frame overlaps), not a timer. Runs once on load, then the frame fades and the line
// stays sharp (design.md: no looping motion on text). Reduced motion renders it sharp with no frame.
import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

const MAX_BLUR = 4.5;
const LERP = 0.14;
const HOLD_FRAMES = 14; // shorter than the brief’s 40: one pass on load, not a loop

export function FocusReveal({ text, className, as: Tag = "h1", id }: { text: string; className?: string; as?: "h1" | "h2" | "p"; id?: string }) {
  const reduce = useReducedMotion();
  const stage = React.useRef<HTMLSpanElement>(null);
  const frame = React.useRef<HTMLSpanElement>(null);
  const words = React.useMemo(() => text.split(" "), [text]);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    if (reduce || !stage.current || !frame.current) return;
    const root = stage.current;
    const spans = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-word]"));
    const box = (el: Element) => {
      const r = el.getBoundingClientRect(), s = root.getBoundingClientRect();
      return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
    };
    let targets = spans.map(box);
    const f = { ...targets[0], w: targets[0].w * 0.6 };
    let i = 0, hold = 0, raf = 0, fade = 1;
    const onResize = () => { targets = spans.map(box); };
    window.addEventListener("resize", onResize);
    const pad = 6;
    const tick = () => {
      const t = targets[i];
      const dx = t.x - f.x;
      f.x += dx * LERP; f.y += (t.y - f.y) * LERP;
      // The extra width while travelling makes the frame stretch toward the next word, then settle on it
      f.w += (t.w + Math.abs(dx) * 0.55 - f.w) * LERP;
      f.h += (t.h - f.h) * LERP;
      const el = frame.current!;
      el.style.transform = `translate(${f.x - pad}px, ${f.y - pad}px)`;
      el.style.width = `${f.w + pad * 2}px`;
      el.style.height = `${f.h + pad * 2}px`;
      spans.forEach((s, k) => {
        if (k < i) return; // words already passed stay sharp
        const b = targets[k];
        const overlap = Math.max(0, Math.min(b.x + b.w, f.x + f.w) - Math.max(b.x, f.x)) * (Math.abs(b.y - f.y) < b.h / 2 ? 1 : 0);
        const sharp = Math.min(1, (overlap / b.w) * 1.5);
        s.style.filter = `blur(${((1 - sharp) * MAX_BLUR).toFixed(2)}px)`;
        s.style.opacity = String(0.34 + sharp * 0.66);
      });
      const arrived = Math.abs(dx) < 1 && Math.abs(t.y - f.y) < 1;
      if (arrived) hold++;
      if (arrived && hold > HOLD_FRAMES) {
        const s = spans[i]; s.style.filter = "none"; s.style.opacity = "1";
        hold = 0; i++;
        if (i >= spans.length) {
          // One pass done: fade the frame out, then stop
          const out = () => { fade -= 0.06; el.style.opacity = String(Math.max(0, fade)); if (fade > 0) raf = requestAnimationFrame(out); else setDone(true); };
          raf = requestAnimationFrame(out);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    const start = window.setTimeout(() => { raf = requestAnimationFrame(tick); }, 350);
    return () => { window.clearTimeout(start); cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, [reduce, words]);

  return (
    <Tag id={id} className={className} aria-label={text}>
      <span ref={stage} className="relative inline" aria-hidden>
        {words.map((w, k) => (
          <React.Fragment key={k}>
            <span data-word className="inline-block" style={reduce ? undefined : { filter: `blur(${MAX_BLUR}px)`, opacity: 0.34 }}>{w}</span>
            {k < words.length - 1 ? " " : null}
          </React.Fragment>
        ))}
        {!reduce && !done ? (
          <span ref={frame} className={cn("pointer-events-none absolute top-0 left-0 rounded-xs border border-brass")}>
            {/* L-shaped corner ticks, top-left and bottom-right */}
            <span className="absolute -top-1 -left-1 size-3 border-t-2 border-l-2 border-brass" />
            <span className="absolute -right-1 -bottom-1 size-3 border-r-2 border-b-2 border-brass" />
          </span>
        ) : null}
      </span>
    </Tag>
  );
}
