// Return focus to whatever opened an overlay when it closes (design.md 7). Radix does this only for its own
// Trigger; most of our sheets and dialogs open from state (a table row, a menu item), so remember the opener.
import * as React from "react";

export function useReturnFocus(onOpenAutoFocus?: (e: Event) => void, onCloseAutoFocus?: (e: Event) => void) {
  const opener = React.useRef<HTMLElement | null>(null);
  return {
    // Fires before focus moves into the overlay, so the active element is still the opener
    onOpenAutoFocus: (e: Event) => { opener.current = document.activeElement as HTMLElement | null; onOpenAutoFocus?.(e); },
    onCloseAutoFocus: (e: Event) => {
      onCloseAutoFocus?.(e);
      if (e.defaultPrevented) return;
      const el = opener.current;
      if (el && el !== document.body && el.isConnected) { e.preventDefault(); el.focus(); }
    },
  };
}
