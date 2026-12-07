// Toasts via sonner, re-styled. Use for failures and effects the page cannot show (design.md 5.4).
import { Toaster as Sonner } from "sonner";
export { toast } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      // Clear of the sticky action bar on long forms such as the booking wizard
      offset={{ bottom: 88, right: 24 }}
      duration={5000}
      gap={8}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "flex w-toast items-start gap-3 rounded-md border border-rule bg-surface p-4 shadow-overlay text-base text-ink",
          title: "font-medium",
          description: "text-sm text-ink-2 mt-0.5",
          actionButton: "ml-auto h-8 shrink-0 rounded-sm bg-navy-700 px-3 text-sm font-medium text-white",
          cancelButton: "h-8 shrink-0 rounded-sm px-3 text-sm text-ink-2",
          error: "[&_[data-icon]]:text-danger",
          success: "[&_[data-icon]]:text-success",
          icon: "mt-0.5 [&_svg]:size-4",
        },
      }}
    />
  );
}
