// Based on shadcn/ui Tabs (MIT, Radix), re-tokenized as underline tabs.
import * as React from "react";
import { Tabs as T } from "radix-ui";
import { cn } from "@/lib/cn";

export const Tabs = T.Root;
export function TabsList({ className, ...props }: React.ComponentProps<typeof T.List>) {
  return <T.List className={cn("flex gap-6 border-b border-rule", className)} {...props} />;
}
export function TabsTrigger({ className, ...props }: React.ComponentProps<typeof T.Trigger>) {
  return (
    <T.Trigger
      className={cn(
        "relative -mb-px inline-flex h-10 items-center gap-2 border-b-2 border-transparent text-base text-ink-2",
        "transition-colors duration-(--dur-short) ease-out hover:text-ink data-[state=active]:border-sea data-[state=active]:text-ink",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:text-muted disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}
export const TabsContent = ({ className, ...p }: React.ComponentProps<typeof T.Content>) => <T.Content className={cn("mt-6 rounded-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus", className)} {...p} />;
