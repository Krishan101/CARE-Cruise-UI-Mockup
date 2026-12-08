// Empty, error, loading and locked states, plus the form error summary (design.md 5.4 and 5.7).
import * as React from "react";
import { AlertCircle, Lock, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/misc";
import { cn } from "@/lib/cn";

export function EmptyState({ title, body, action, className }: { title: string; body: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-start gap-3 rounded-md border border-dashed border-rule-strong px-6 py-10", className)}>
      <div>
        <p className="text-md font-medium text-ink">{title}</p>
        <p className="mt-1 max-w-prose text-base text-ink-2">{body}</p>
      </div>
      {action}
    </div>
  );
}

export function ErrorState({ title = "This list did not load", body, onRetry }: { title?: string; body: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-md bg-danger-soft px-5 py-4">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
      <div className="flex-1">
        <p className="font-medium text-ink">{title}</p>
        <p className="text-sm text-ink-2">{body}</p>
      </div>
      {onRetry ? <Button size="sm" onClick={onRetry}><RotateCw aria-hidden />Retry</Button> : null}
    </div>
  );
}

/** Loading rows in the shape of a table. Shown after 200ms in real use. */
export function LoadingRows({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading" className="divide-y divide-rule">
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex h-11 items-center gap-6 px-3">
          {Array.from({ length: cols }, (_, c) => <Skeleton key={c} className={cn("h-3", c === 0 ? "w-16" : c === 1 ? "w-40" : "w-24")} />)}
        </div>
      ))}
    </div>
  );
}

export function LockedBanner({ shipName, tripName, more = 0, onOpenTrip }: { shipName: string; tripName: string; more?: number; onOpenTrip?: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-rule bg-paper-2 px-4 py-3">
      <Lock className="size-4 shrink-0 text-ink-2" aria-hidden />
      <p className="flex-1 text-base text-ink">
        {shipName}'s structure is locked because <span className="font-medium">{tripName}</span>{more ? ` and ${more} more trip${more === 1 ? "" : "s"} are` : " is"} scheduled on it. Cabins, entertainment units and restaurants are read only.
      </p>
      {onOpenTrip ? <Button variant="link" onClick={onOpenTrip}>Open trip</Button> : null}
    </div>
  );
}

export function ErrorSummary({ errors }: { errors: { fieldId: string; message: string }[] }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { if (errors.length) ref.current?.focus(); }, [errors.length]);
  if (!errors.length) return null;
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="rounded-md border border-danger/30 bg-danger-soft px-4 py-3 focus-visible:outline-2 focus-visible:outline-focus">
      <p className="font-medium text-ink">Fix {errors.length === 1 ? "this field" : `these ${errors.length} fields`} to continue</p>
      <ul className="mt-1.5 list-none space-y-1 p-0">
        {errors.map((e) => (
          <li key={e.fieldId}><a href={`#${e.fieldId}`} onClick={(ev) => { ev.preventDefault(); document.getElementById(e.fieldId)?.focus(); }} className="text-sm text-danger underline underline-offset-2">{e.message}</a></li>
        ))}
      </ul>
    </div>
  );
}
