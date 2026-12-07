// Label above, helper line reserved so an error never shifts layout (design.md 5.3).
import * as React from "react";
import { cn } from "@/lib/cn";

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return <label data-slot="label" className={cn("block text-sm font-medium text-ink", className)} {...props} />;
}

interface FieldProps {
  id: string;
  label: React.ReactNode;
  helper?: React.ReactNode;
  error?: React.ReactNode;
  optional?: boolean;
  className?: string;
  children: React.ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
}

export function Field({ id, label, helper, error, optional, className, children }: FieldProps) {
  const msgId = `${id}-msg`;
  const control = React.cloneElement(children, { id, "aria-invalid": error ? true : undefined, "aria-describedby": helper || error ? msgId : undefined });
  return (
    <div className={cn("flex flex-col gap-1.5 pb-1", className)}>
      <Label htmlFor={id}>
        {label}
        {optional ? <span className="ml-1.5 font-normal text-muted">Optional</span> : null}
      </Label>
      {control}
      <p id={msgId} className={cn("min-h-4 text-xs", error ? "text-danger" : "text-muted")} aria-live="polite">
        {error ?? helper}
      </p>
    </div>
  );
}

/** After a failed submit, move focus to the first field marked invalid (design.md 5.4). Waits a frame so the
 *  error state has rendered. */
export function focusFirstInvalid(scope?: string) {
  requestAnimationFrame(() => {
    const root: ParentNode = (scope && document.querySelector(scope)) || document;
    (root.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus();
  });
}
