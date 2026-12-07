// Bed meter: one segment per bed, filled per guest aged 5+. Under-5 guests listed separately as "no bed".
import { cn } from "@/lib/cn";

export function BedMeter({ beds, used, underFive = 0, className }: { beds: number; used: number; underFive?: number; className?: string }) {
  const over = used > beds;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex gap-1" role="meter" aria-valuemin={0} aria-valuemax={beds} aria-valuenow={used} aria-label={`${used} of ${beds} beds used`}>
        {Array.from({ length: Math.max(beds, used) }, (_, i) => (
          <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-(--dur-short)",
            i < Math.min(used, beds) ? "bg-navy-700" : i < beds ? "bg-paper-3" : "bg-danger")} />
        ))}
      </div>
      <p className={cn("text-xs tabular-nums", over ? "font-medium text-danger" : "text-muted")}>
        {used} of {beds} bed{beds === 1 ? "" : "s"}{underFive ? `, ${underFive} under 5 (no bed)` : ""}{over ? `, ${used - beds} over` : ""}
      </p>
    </div>
  );
}
