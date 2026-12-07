import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge our custom token names so `text-md` (size) and `text-ink` (color) don't collide.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["xs", "sm", "base", "md", "lg", "xl", "2xl", "body", "lead", "h3", "h2", "display", "wm-sm", "wm-md", "wm-lg"],
      radius: ["xs", "sm", "md", "lg", "full"],
      shadow: ["card", "overlay", "select-edge"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
