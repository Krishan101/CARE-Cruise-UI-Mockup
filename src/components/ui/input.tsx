// Based on shadcn/ui Input and Textarea (MIT), re-tokenized. Focus is an inset outline, border width never changes.
import * as React from "react";
import { cn } from "@/lib/cn";

const base =
  "w-full min-w-0 rounded-sm border border-rule-strong bg-surface text-ink text-base placeholder:text-muted " +
  "transition-[border-color,background-color] duration-(--dur-short) ease-out hover:border-ink-2 " +
  "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus " +
  "disabled:opacity-55 disabled:cursor-not-allowed disabled:bg-paper-2 " +
  "aria-invalid:border-danger aria-invalid:hover:border-danger";

export function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return <input data-slot="input" type={type} className={cn(base, "h-9 px-3", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn(base, "min-h-20 px-3 py-2", className)} {...props} />;
}

/** Input with fixed text before or after, e.g. "$" or "nights". */
export function InputAddon({ before, after, className, ...props }: React.ComponentProps<"input"> & { before?: React.ReactNode; after?: React.ReactNode }) {
  return (
    <div className={cn("relative flex items-center", className)}>
      {before ? <span className="pointer-events-none absolute left-3 text-muted">{before}</span> : null}
      <Input className={cn(before && "pl-7", after && "pr-16", "tabular-nums")} {...props} />
      {after ? <span className="pointer-events-none absolute right-3 text-sm text-muted">{after}</span> : null}
    </div>
  );
}
