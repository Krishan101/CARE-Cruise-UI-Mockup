// Stat: label, figure, and what it compares to. No icon tiles, no sparklines (design.md 5.4).
import * as React from "react";
import { cn } from "@/lib/cn";

export function Stat({ label, value, compare, className }: { label: string; value: React.ReactNode; compare?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <span className="truncate text-sm text-ink-2">{label}</span>
      <span className="text-xl font-medium text-ink tabular-nums">{value}</span>
      {compare ? <span className="text-sm text-muted tabular-nums">{compare}</span> : null}
    </div>
  );
}

/** A row of stats parted by vertical hairlines, no leading or trailing padding. */
export function StatRow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid auto-cols-fr grid-flow-col rounded-md border border-rule bg-surface py-5 [&>*]:px-6 [&>*+*]:border-l [&>*+*]:border-rule", className)}>
      {children}
    </div>
  );
}
