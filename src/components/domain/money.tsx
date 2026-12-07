// Money and figures. Tween on change (Magic UI NumberTicker idea, rebuilt on Motion), final value announced politely.
import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { money } from "@/lib/format";
import { cn } from "@/lib/cn";

export function useTween(value: number, duration = 0.4) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduce) { setShown(value); from.current = value; return; }
    const c = animate(from.current, value, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setShown });
    from.current = value;
    return () => c.stop();
  }, [value, reduce, duration]);
  return shown;
}

export function Money({ value, tween, className, refund }: { value: number; tween?: boolean; className?: string; refund?: boolean }) {
  const t = useTween(value);
  const v = tween ? t : value;
  return (
    <span className={cn("tabular-nums whitespace-nowrap", className)} aria-live={tween ? "polite" : undefined}>
      {refund ? "Refund " : ""}{v < 0 ? `−${money(Math.abs(v))}` : money(v)}
    </span>
  );
}

export function Count({ value, className }: { value: number; className?: string }) {
  const t = useTween(value);
  return <span className={cn("tabular-nums", className)} aria-live="polite">{Math.round(t).toLocaleString("en-US")}</span>;
}
