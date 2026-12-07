// Based on shadcn/ui Dialog (MIT, Radix), re-tokenized. Use for confirmations and destructive actions only (design.md 5.4).
import * as React from "react";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useReturnFocus } from "./return-focus";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export function DialogContent({ className, children, onOpenAutoFocus, onCloseAutoFocus, ...props }: React.ComponentProps<typeof D.Content>) {
  const returnFocus = useReturnFocus(onOpenAutoFocus, onCloseAutoFocus);
  return (
    <D.Portal>
      <D.Overlay className="anim-overlay fixed inset-0 z-(--z-modal) bg-navy-900/40" />
      <D.Content
        className={cn(
          "anim-dialog fixed top-1/2 left-1/2 z-(--z-modal) w-full max-w-dialog -translate-x-1/2 -translate-y-1/2",
          "rounded-lg bg-surface p-6 shadow-overlay focus-visible:outline-none",
          className,
        )}
        {...props}
        {...returnFocus}
      >
        {children}
        <D.Close className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-sm text-muted transition-colors duration-(--dur-short) hover:bg-paper-2 hover:text-ink">
          <X className="size-4" aria-hidden />
          <span className="sr-only">Close</span>
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}
export const DialogTitle = ({ className, ...p }: React.ComponentProps<typeof D.Title>) => <D.Title className={cn("pr-8 text-md font-medium text-ink", className)} {...p} />;
export const DialogDescription = ({ className, ...p }: React.ComponentProps<typeof D.Description>) => <D.Description className={cn("mt-1.5 text-base text-ink-2", className)} {...p} />;
export const DialogFooter = ({ className, ...p }: React.ComponentProps<"div">) => <div className={cn("mt-6 flex justify-end gap-2", className)} {...p} />;
