// Based on shadcn/ui Select (MIT, Radix), re-tokenized.
import * as React from "react";
import { Select as S } from "radix-ui";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export const Select = S.Root;
export const SelectValue = S.Value;
export const SelectGroup = S.Group;

export function SelectTrigger({ className, children, ...props }: React.ComponentProps<typeof S.Trigger>) {
  return (
    <S.Trigger
      className={cn(
        "flex h-9 w-full items-center justify-between gap-2 rounded-sm border border-rule-strong bg-surface px-3 text-base text-ink",
        "transition-[border-color] duration-(--dur-short) ease-out hover:border-ink-2 data-[placeholder]:text-muted",
        "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus disabled:cursor-not-allowed disabled:bg-paper-2 disabled:text-muted disabled:border-rule aria-invalid:border-danger",
        className,
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <S.Icon asChild><ChevronDown className="size-4 text-muted" aria-hidden /></S.Icon>
    </S.Trigger>
  );
}

export function SelectContent({ className, children, ...props }: React.ComponentProps<typeof S.Content>) {
  return (
    <S.Portal>
      <S.Content
        position="popper"
        sideOffset={4}
        className={cn("anim-pop z-(--z-popover) max-h-80 min-w-(--radix-select-trigger-width) overflow-hidden rounded-md border border-rule bg-surface p-1 shadow-overlay", className)}
        {...props}
      >
        <S.Viewport>{children}</S.Viewport>
      </S.Content>
    </S.Portal>
  );
}

export function SelectItem({ className, children, ...props }: React.ComponentProps<typeof S.Item>) {
  return (
    <S.Item
      className={cn(
        "relative flex h-8 cursor-default items-center rounded-xs pr-8 pl-2.5 text-base text-ink outline-none select-none",
        "data-[highlighted]:bg-paper-2 data-[disabled]:text-muted data-[disabled]:cursor-not-allowed",
        className,
      )}
      {...props}
    >
      <S.ItemText>{children}</S.ItemText>
      <S.ItemIndicator className="absolute right-2.5"><Check className="size-4 text-sea" aria-hidden /></S.ItemIndicator>
    </S.Item>
  );
}

export function SelectLabel({ className, ...props }: React.ComponentProps<typeof S.Label>) {
  return <S.Label className={cn("px-2.5 pt-2 pb-1 text-xs text-muted", className)} {...props} />;
}
