// Based on shadcn/ui Input and Textarea (MIT), re-tokenized. Focus is an inset outline, border width never changes.
import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

const base =
  "w-full min-w-0 rounded-sm border border-rule-strong bg-surface text-ink text-base placeholder:text-muted " +
  "transition-[border-color,background-color] duration-(--dur-short) ease-out hover:border-ink-2 " +
  "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus " +
  "disabled:cursor-not-allowed disabled:bg-paper-2 disabled:text-muted disabled:border-rule " +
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

/** Password input with a show and hide toggle. Takes the same props as Input; id lands on the input itself. */
export function PasswordInput({ className, ...props }: React.ComponentProps<"input">) {
  const [show, setShow] = React.useState(false);
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className={cn("pr-11", className)} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
        className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-sm text-muted hover:bg-paper-2 hover:text-ink">
        {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  );
}
