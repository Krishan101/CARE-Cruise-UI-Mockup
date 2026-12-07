// Photo slot: a sized frame for a real photograph, with a tonal stand-in until the photo is supplied.
// Optional drift: the image layer moves slightly slower than the page (parallax on imagery, design.md 4.2).
import * as React from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

type Tone = "navy" | "sea" | "harbor" | "brass";
const tones: Record<Tone, string> = {
  navy: "bg-linear-to-b from-navy-800 to-navy-900",
  sea: "bg-linear-to-b from-loc-right to-navy-700",
  harbor: "bg-linear-to-b from-paper-2 to-paper-3",
  brass: "bg-linear-to-b from-brass-hover to-brass",
};

interface Props { label: string; src?: string; alt?: string; tone?: Tone; className?: string; drift?: boolean; children?: React.ReactNode }

export function PhotoSlot({ label, src, alt = "", tone = "navy", className, drift = true, children }: Props) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce || !drift ? [0, 0] : [-28, 28]);
  return (
    <figure ref={ref} className={cn("relative overflow-hidden rounded-lg", className)}>
      <motion.div style={{ y }} className="absolute -inset-y-8 inset-x-0">
        {src ? <img src={src} alt={alt} className="size-full object-cover" /> : <div className={cn("size-full", tones[tone])} />}
      </motion.div>
      {!src ? (
        <figcaption className={cn("absolute bottom-3 left-4 text-xs", tone === "harbor" || tone === "brass" ? "text-ink-2" : "text-mist")}>
          Photo slot: {label}
        </figcaption>
      ) : null}
      {children ? <div className="relative">{children}</div> : null}
    </figure>
  );
}
