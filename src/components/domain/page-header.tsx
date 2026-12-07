// Page header for staff screens: title, optional context line, one primary action on the right (design.md 6).
import * as React from "react";
import { cn } from "@/lib/cn";

export function PageHeader({ title, context, actions, className }: { title: string; context?: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-end justify-between gap-6 pb-6", className)}>
      <div className="min-w-0">
        <h1 className="truncate text-lg font-medium text-ink">{title}</h1>
        {context ? <p className="mt-1 text-base text-ink-2">{context}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
