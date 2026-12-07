// Helpers for table pages (design.md 5.6): search box, sort state, and a framed table container.
import * as React from "react";
import { Link } from "react-router";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";

export function SearchBox({ value, onChange, placeholder = "Search", className, label = "Search" }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string; label?: string }) {
  return (
    <div className={cn("relative w-72", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label}
        className="h-9 w-full rounded-sm border border-rule-strong bg-surface pr-8 pl-9 text-base text-ink placeholder:text-muted hover:border-ink-2 focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search" className="absolute top-1/2 right-1.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-xs text-muted hover:text-ink">
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

export function Toolbar({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mb-4 flex flex-wrap items-center gap-3", className)}>{children}</div>;
}

export function TableFrame({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-md border border-rule bg-surface">
      {children}
      {footer ? <div className="border-t border-rule px-4 py-2.5 text-sm text-muted">{footer}</div> : null}
    </div>
  );
}

export type SortDir = "asc" | "desc";
export function useSort<K extends string>(initial: K, dir: SortDir = "asc") {
  const [key, setKey] = React.useState<K>(initial);
  const [d, setD] = React.useState<SortDir>(dir);
  const toggle = (k: K) => { if (k === key) setD(d === "asc" ? "desc" : "asc"); else { setKey(k); setD("asc"); } };
  const dirFor = (k: K) => (k === key ? d : undefined);
  const sort = <T,>(rows: T[], get: (r: T, k: K) => string | number) =>
    [...rows].sort((a, b) => { const x = get(a, key), y = get(b, key); const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true }); return d === "asc" ? c : -c; });
  return { key, toggle, dirFor, sort };
}

/** Definition list for detail panels. */
export function KeyValues({ items, className }: { items: [React.ReactNode, React.ReactNode][]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-3 text-base", className)}>
      {items.map(([k, v], i) => (
        <React.Fragment key={i}><dt className="text-ink-2">{k}</dt><dd className="text-ink tabular-nums">{v}</dd></React.Fragment>
      ))}
    </dl>
  );
}

/** The keyboard handle for a clickable row: the row's name as a real button or link. The row's own click still
 *  works for the mouse; this gives keyboard and screen-reader users the same action (design.md 7). */
export function RowAction({ children, onClick, to, className }: { children: React.ReactNode; onClick?: () => void; to?: string; className?: string }) {
  const cls = cn("rounded-xs text-left font-medium whitespace-nowrap text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", className);
  if (to) return <Link to={to} className={cls} onClick={(e) => e.stopPropagation()}>{children}</Link>;
  return <button type="button" className={cls} onClick={(e) => { e.stopPropagation(); onClick?.(); }}>{children}</button>;
}
