// Based on shadcn/ui Button (MIT), re-tokenized for CARE. See design.md 5.3.
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap select-none border border-transparent " +
    "transition-[background-color,border-color,color,transform] duration-(--dur-short) ease-out active:translate-y-px " +
    "disabled:opacity-55 disabled:cursor-not-allowed disabled:active:translate-y-0 aria-disabled:opacity-55 aria-disabled:cursor-not-allowed " +
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary: "bg-navy-700 text-white hover:bg-navy-800",
        secondary: "bg-surface text-ink border-rule-strong hover:bg-paper-2",
        ghost: "bg-transparent text-ink-2 hover:bg-paper-2 hover:text-ink",
        danger: "bg-surface text-danger border-rule-strong hover:bg-danger-soft",
        "danger-solid": "bg-danger text-white hover:bg-danger-strong",
        brass: "bg-brass text-navy-900 hover:bg-brass-hover",
        "on-navy": "bg-transparent text-harbor border-harbor-line hover:bg-navy-800",
        link: "border-0 bg-transparent px-0 text-sea underline-offset-4 hover:underline h-auto",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-9 px-4 text-base",
        lg: "h-10 px-5 text-base",
        xl: "h-12 px-6 text-md",
        icon: "size-9",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  },
);

export interface ButtonProps extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export function Button({ className, variant, size, asChild, loading, children, disabled, type = "button", ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "secondary"}
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? children : (<>{loading ? <LoaderCircle className="animate-spin" aria-hidden /> : null}{children}</>)}
    </Comp>
  );
}
