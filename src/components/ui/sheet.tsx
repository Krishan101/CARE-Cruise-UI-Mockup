// Right-side drawer. Based on shadcn/ui Sheet (MIT, Radix), re-tokenized. Default editor for forms (480) and details (720).
import * as React from "react";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useReturnFocus } from "./return-focus";

export const Sheet = D.Root;
export const SheetTrigger = D.Trigger;
export const SheetClose = D.Close;

export function SheetContent({ className, children, size = "form", onOpenAutoFocus, onCloseAutoFocus, ...props }: React.ComponentProps<typeof D.Content> & { size?: "form" | "detail" }) {
  const returnFocus = useReturnFocus(onOpenAutoFocus, onCloseAutoFocus);
  return (
    <D.Portal>
      <D.Overlay className="anim-overlay fixed inset-0 z-(--z-modal) bg-navy-900/30" />
      <D.Content
        className={cn(
          "anim-sheet fixed inset-y-0 right-0 z-(--z-modal) flex w-full flex-col bg-surface shadow-overlay focus-visible:outline-none",
          size === "form" ? "max-w-sheet" : "max-w-sheet-lg",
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
export const SheetHeader = ({ className, ...p }: React.ComponentProps<"div">) => <div className={cn("border-b border-rule px-6 pt-5 pb-4 pr-14", className)} {...p} />;
export const SheetTitle = ({ className, ...p }: React.ComponentProps<typeof D.Title>) => <D.Title className={cn("text-md font-medium text-ink", className)} {...p} />;
export const SheetDescription = ({ className, ...p }: React.ComponentProps<typeof D.Description>) => <D.Description className={cn("mt-1 text-sm text-ink-2", className)} {...p} />;
export const SheetBody = ({ className, ...p }: React.ComponentProps<"div">) => <div className={cn("flex-1 overflow-y-auto px-6 py-5", className)} {...p} />;
export const SheetFooter = ({ className, ...p }: React.ComponentProps<"div">) => <div className={cn("flex justify-end gap-2 border-t border-rule px-6 py-4", className)} {...p} />;
