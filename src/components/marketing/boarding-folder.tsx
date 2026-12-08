// Card Folder (adapted from the Thinking Gods brief): a folder whose front face, cut with a tab-shaped notch by an
// SVG mask, drops away to reveal what is inside. Here the thing inside is a boarding pass for the cabin picked on
// the deck map: with no cabin picked the folder is closed; picking one slides the face down and raises the pass.
// Navy and brass instead of the brief’s iridescent sheen (design.md Floor 7).
import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";


export function BoardingFolder({ open, label, children, empty }: { open: boolean; label: string; children: React.ReactNode; empty: React.ReactNode }) {
  const reduce = useReducedMotion();
  const id = React.useId().replace(/:/g, "");
  // --ease-out is the brief’s cubic-bezier(.22,1,.36,1)
  const t = reduce ? "duration-0" : "duration-(--dur-long) ease-out";
  return (
    <div className={cn("relative h-140 overflow-hidden rounded-lg transition-transform motion-reduce:transition-none", t, open ? "-translate-y-2" : "")}>
      {/* Back of the folder, with its tab */}
      <svg className="absolute inset-0 size-full" viewBox="0 0 360 480" preserveAspectRatio="none" aria-hidden>
        <path d="M0 34 Q0 22 12 22 L118 22 Q128 22 132 12 Q136 2 146 2 L348 2 Q360 2 360 14 L360 468 Q360 480 348 480 L12 480 Q0 480 0 468 Z" fill="var(--color-navy-800)" />
      </svg>
      {/* The pass, rising out of the folder */}
      <div className={cn("absolute inset-x-5 top-8 bottom-24 transition-[transform,opacity]", t, open ? "translate-y-0 opacity-100" : "translate-y-1/3 opacity-0")} aria-hidden={!open}>
        {children}
      </div>
      {/* Front face: a masked rect, so the notch reads whatever the fill */}
      <svg className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-3/5 w-full transition-transform", t, open ? "translate-y-3/4" : "translate-y-0")} viewBox="0 0 360 288" preserveAspectRatio="none" aria-hidden>
        <defs>
          <mask id={`notch-${id}`}>
            <rect width="360" height="288" fill="white" />
            {/* Tab-shaped cut along the top edge: two 11px rounded shoulders rising to a flat top */}
            <path d="M200 0 L200 0 Q211 0 211 11 L211 12 Q211 22 222 22 L360 22 L360 0 Z" fill="black" />
          </mask>
        </defs>
        <rect width="360" height="288" rx="12" fill="var(--color-navy-700)" mask={`url(#notch-${id})`} />
        <line x1="16" y1="40" x2="344" y2="40" stroke="var(--color-brass)" strokeOpacity="0.5" strokeWidth="1" />
      </svg>
      <div className={cn("absolute inset-x-6 bottom-6 transition-opacity", t, open ? "opacity-0" : "opacity-100")} aria-hidden={open}>
        <p className="font-mono text-xs text-brass">{label}</p>
        <div className="mt-2">{empty}</div>
      </div>
    </div>
  );
}
