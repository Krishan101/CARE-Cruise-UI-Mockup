// CARE Cruise logo (Cradle). Mark inline so it takes currentColor; wordmark set in the brand fonts.
// For files outside the app (email, print), use brand/logo/*.svg which have outlined text.
import { cn } from "@/lib/cn";
import { MARK_FILL, MARK_STROKE } from "./logo-paths";

export function Mark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path fill="currentColor" fillRule="evenodd" d={MARK_FILL} />
      <path fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" d={MARK_STROKE} />
    </svg>
  );
}

type Variant = "navy" | "white" | "brass";
const colors: Record<Variant, { mark: string; care: string; cruise: string }> = {
  navy: { mark: "text-navy-900", care: "text-navy-900", cruise: "text-ink-2" },
  white: { mark: "text-white", care: "text-white", cruise: "text-mist" },
  brass: { mark: "text-brass", care: "text-harbor", cruise: "text-mist" },
};
export function Logo({ variant = "navy", size = "md", className }: { variant?: Variant; size?: "sm" | "md" | "lg"; className?: string }) {
  const c = colors[variant];
  const s = { sm: ["size-7", "text-wm-sm", "text-sm"], md: ["size-9", "text-wm-md", "text-base"], lg: ["size-12", "text-wm-lg", "text-wm-sm"] }[size];
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)} aria-label="CARE Cruise" role="img">
      <Mark className={cn(s[0], c.mark, "shrink-0")} />
      <span className="inline-flex items-baseline gap-2 leading-none" aria-hidden>
        <span className={cn("font-display tracking-wordmark", s[1], c.care)}>CARE</span>
        <span className={cn("font-medium", s[2], c.cruise)}>Cruise</span>
      </span>
    </span>
  );
}
