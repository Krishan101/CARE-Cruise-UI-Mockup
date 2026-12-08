// Checkbox, radio group and switch. Based on shadcn/ui (MIT, Radix), re-tokenized. 16px controls, 44px hit area via label.
import * as React from "react";
import { Checkbox as C, RadioGroup as R, Switch as Sw } from "radix-ui";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/cn";

const box =
  "peer inline-flex size-4 shrink-0 items-center justify-center border border-rule-strong bg-surface text-white " +
  "transition-[background-color,border-color] duration-(--dur-micro) ease-out hover:border-ink-2 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:border-rule disabled:bg-paper-2 " +
  "data-[state=checked]:border-navy-700 data-[state=checked]:bg-navy-700 data-[state=indeterminate]:border-navy-700 data-[state=indeterminate]:bg-navy-700 " +
  "disabled:data-[state=checked]:border-muted disabled:data-[state=checked]:bg-muted disabled:data-[state=indeterminate]:border-muted disabled:data-[state=indeterminate]:bg-muted";

export function Checkbox({ className, ...props }: React.ComponentProps<typeof C.Root>) {
  return (
    <C.Root className={cn(box, "rounded-xs", className)} {...props}>
      <C.Indicator className="flex items-center justify-center">
        {props.checked === "indeterminate" ? <Minus className="size-3.5" strokeWidth={2.5} /> : <Check className="size-3.5" strokeWidth={2.5} />}
      </C.Indicator>
    </C.Root>
  );
}

export const RadioGroup = ({ className, ...props }: React.ComponentProps<typeof R.Root>) => (
  <R.Root className={cn("grid gap-2", className)} {...props} />
);
export function Radio({ className, ...props }: React.ComponentProps<typeof R.Item>) {
  return (
    <R.Item className={cn(box, "rounded-full", className)} {...props}>
      <R.Indicator className="block size-1.5 rounded-full bg-white" />
    </R.Item>
  );
}

export function Switch({ className, ...props }: React.ComponentProps<typeof Sw.Root>) {
  return (
    <Sw.Root
      className={cn(
        "inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent bg-rule-strong p-0.5",
        "transition-colors duration-(--dur-short) ease-out data-[state=checked]:bg-navy-700",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:bg-paper-3 disabled:data-[state=checked]:bg-muted",
        className,
      )}
      {...props}
    >
      <Sw.Thumb className="block size-4 rounded-full bg-white shadow-card transition-transform duration-(--dur-short) ease-out data-[state=checked]:translate-x-4" />
    </Sw.Root>
  );
}

/** A label row with a 44px tall hit area around a small control. */
export function ChoiceRow({ control, children, hint, disabled }: { control: React.ReactNode; children: React.ReactNode; hint?: React.ReactNode; disabled?: boolean }) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-start gap-3 py-2.5", disabled && "cursor-not-allowed text-muted")}>
      <span className="pt-0.5">{control}</span>
      <span className="flex flex-col">
        <span className="text-base text-ink">{children}</span>
        {hint ? <span className="text-sm text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}
