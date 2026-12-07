// Table primitives (design.md 5.4): full width, horizontal hairlines only, sentence-case heads, numbers right-aligned.
import * as React from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/cn";

export const Table = ({ className, ...p }: React.ComponentProps<"table">) => (
  <div className="w-full overflow-x-auto"><table className={cn("w-full border-collapse text-base tabular-nums", className)} {...p} /></div>
);
export const THead = ({ className, ...p }: React.ComponentProps<"thead">) => <thead className={cn("sticky top-0 z-(--z-raised) bg-paper-2", className)} {...p} />;
export const TBody = (p: React.ComponentProps<"tbody">) => <tbody {...p} />;
/** Alignment rule (design.md 5.4): text, dates, identifiers and status left; quantities and money right, in a
 *  compact column (w-32 minimum) so figures sit together under their heading while text columns take the
 *  remaining width. */
export function Th({ className, align, ...p }: React.ComponentProps<"th"> & { align?: "right" }) {
  return <th className={cn("h-9 border-b border-rule px-3 text-left first:pl-4 last:pr-5 text-sm font-medium whitespace-nowrap text-ink-2", align === "right" && "w-32 text-right", className)} {...p} />;
}
export function SortTh({ children, dir, onSort, align, className }: { children: React.ReactNode; dir?: "asc" | "desc"; onSort?: () => void; align?: "right"; className?: string }) {
  const Icon = dir === "asc" ? ArrowUp : dir === "desc" ? ArrowDown : ChevronsUpDown;
  return (
    <Th align={align} aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"} className={className}>
      <button type="button" onClick={onSort} className={cn("inline-flex items-center gap-1 rounded-xs align-middle hover:text-ink", align === "right" && "flex-row-reverse")}>
        {children}<Icon className={cn("size-3.5", dir ? "text-ink" : "text-muted")} aria-hidden />
      </button>
    </Th>
  );
}
export function Tr({ className, selected, muted, ...p }: React.ComponentProps<"tr"> & { selected?: boolean; muted?: boolean }) {
  return (
    <tr
      aria-selected={selected || undefined}
      className={cn(
        "border-b border-rule transition-colors duration-(--dur-micro) hover:bg-paper-2",
        selected && "bg-paper-3 shadow-select-edge hover:bg-paper-3",
        muted && "text-muted [&_td]:line-through [&_td.keep]:no-underline",
        className,
      )}
      {...p}
    />
  );
}
export function Td({ className, align, ...p }: React.ComponentProps<"td"> & { align?: "right" }) {
  return <td className={cn("h-11 px-3 py-2 align-middle first:pl-4 last:pr-5 last:[&_[data-variant=ghost]:last-child]:-mr-3", align === "right" && "text-right", className)} {...p} />;
}
