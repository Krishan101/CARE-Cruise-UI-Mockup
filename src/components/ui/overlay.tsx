// Popover, tooltip and dropdown menu. Based on shadcn/ui (MIT, Radix), re-tokenized.
import * as React from "react";
import { Popover as P, Tooltip as T, DropdownMenu as M } from "radix-ui";
import { cn } from "@/lib/cn";

const panel = "anim-pop z-(--z-popover) rounded-md border border-rule bg-surface shadow-overlay";

export const Popover = P.Root;
export const PopoverTrigger = P.Trigger;
export const PopoverAnchor = P.Anchor;
export function PopoverContent({ className, sideOffset = 6, ...props }: React.ComponentProps<typeof P.Content>) {
  return <P.Portal><P.Content sideOffset={sideOffset} collisionPadding={16} className={cn(panel, "w-72 p-4", className)} {...props} /></P.Portal>;
}

/** Tooltip: 800ms hover delay, instant on keyboard focus (Radix opens on focus without delay). */
export const TooltipProvider = ({ children }: { children: React.ReactNode }) => <T.Provider delayDuration={800} skipDelayDuration={300}>{children}</T.Provider>;
export function Tooltip({ content, children, side = "top" }: { content: React.ReactNode; children: React.ReactElement; side?: "top" | "bottom" | "left" | "right" }) {
  return (
    <T.Root>
      <T.Trigger asChild>{children}</T.Trigger>
      <T.Portal>
        <T.Content side={side} sideOffset={6} collisionPadding={12} className="anim-pop z-(--z-tooltip) max-w-64 rounded-sm bg-navy-900 px-2.5 py-1.5 text-sm text-white shadow-overlay">
          {content}
        </T.Content>
      </T.Portal>
    </T.Root>
  );
}

export const Menu = M.Root;
export const MenuTrigger = M.Trigger;
export function MenuContent({ className, align = "end", ...props }: React.ComponentProps<typeof M.Content>) {
  return <M.Portal><M.Content align={align} sideOffset={4} collisionPadding={16} className={cn(panel, "min-w-48 p-1", className)} {...props} /></M.Portal>;
}
export function MenuItem({ className, tone, ...props }: React.ComponentProps<typeof M.Item> & { tone?: "danger" }) {
  return (
    <M.Item
      className={cn(
        "flex min-h-8 cursor-default items-center gap-2.5 rounded-xs px-2.5 py-1.5 text-base outline-none select-none data-[highlighted]:bg-paper-2 data-[disabled]:text-muted data-[disabled]:cursor-not-allowed",
        "[&_svg]:size-4 [&_svg]:text-muted",
        tone === "danger" ? "text-danger [&_svg]:text-danger" : "text-ink",
        className,
      )}
      {...props}
    />
  );
}
export const MenuSeparator = () => <M.Separator className="my-1 h-px bg-rule" />;
export const MenuLabel = ({ className, ...p }: React.ComponentProps<typeof M.Label>) => <M.Label className={cn("px-2.5 pt-2 pb-1 text-xs text-muted", className)} {...p} />;
