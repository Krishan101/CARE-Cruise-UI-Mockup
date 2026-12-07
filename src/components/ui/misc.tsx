// Small pieces: status tag, keycap, skeleton, separator.
import * as React from "react";
import { cn } from "@/lib/cn";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "navy";
const toneCls: Record<Tone, string> = {
  neutral: "bg-paper-3 text-ink-2",
  info: "bg-info-soft text-sea",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-ink",
  danger: "bg-danger-soft text-danger",
  navy: "bg-navy-700 text-white",
};
/** Status tag: always a word, never color alone. */
export function Tag({ tone = "neutral", className, children, dot }: { tone?: Tone; className?: string; children: React.ReactNode; dot?: boolean }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap", toneCls[tone], className)}>
      {dot ? <span className="size-1.5 rounded-full bg-current" aria-hidden /> : null}
      {children}
    </span>
  );
}

export const Kbd = ({ className, ...p }: React.ComponentProps<"kbd">) => (
  <kbd className={cn("inline-flex h-5 min-w-5 items-center justify-center rounded-xs border border-rule-strong bg-surface px-1 font-mono text-xs text-ink-2", className)} {...p} />
);

export const Skeleton = ({ className, ...p }: React.ComponentProps<"div">) => <div aria-hidden className={cn("skeleton h-4", className)} {...p} />;

export const Separator = ({ className, vertical }: { className?: string; vertical?: boolean }) => (
  <div role="separator" className={cn(vertical ? "w-px self-stretch" : "h-px w-full", "bg-rule", className)} />
);
