// Vertical itinerary: ordered port calls with arrival and departure, nights between calls.
// Read only here; the editable version (reorder, pickers, validation) is built on this in Phase 7.
import { Anchor, Ship } from "lucide-react";
import type { TripSegment } from "@/mock/types";
import * as db from "@/mock/data";
import { cn } from "@/lib/cn";
import { dateTime } from "@/lib/format";

const dayDiff = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86_400_000);

export function ItineraryTimeline({ segments, errors = {}, className }: { segments: TripSegment[]; errors?: Record<number, string>; className?: string }) {
  const segs = [...segments].sort((a, b) => a.segmentSequence - b.segmentSequence);
  return (
    <ol className={cn("relative list-none p-0", className)}>
      {segs.map((s, i) => {
        const port = db.ports.find((p) => p.portId === s.portId)!;
        const first = i === 0, last = i === segs.length - 1;
        const prevOut = segs[i - 1]?.departureDatetime;
        const gap = prevOut && s.arrivalDatetime ? dayDiff(prevOut, s.arrivalDatetime) : 0;
        return (
          <li key={s.segmentSequence} className="relative flex gap-4">
            {/* spine */}
            <span className="relative flex w-8 shrink-0 justify-center" aria-hidden>
              {!last ? <span className="absolute top-6 bottom-0 w-px bg-rule-strong" /> : null}
              {!first ? <span className="absolute top-0 h-3 w-px bg-rule-strong" /> : null}
              <span className={cn("relative z-(--z-base) mt-3 flex size-6 items-center justify-center rounded-full",
                first || last ? "bg-navy-700 text-white" : "border-2 border-navy-700 bg-surface")}>
                {first ? <Ship className="size-3.5" /> : last ? <Anchor className="size-3.5" /> : null}
              </span>
            </span>
            <div className={cn("min-w-0 flex-1 pb-6", errors[s.segmentSequence] && "pb-4")}>
              {gap >= 2 && !first ? <p className="-mt-1 mb-2 font-mono text-xs text-muted">{gap - 1} {gap - 1 === 1 ? "day" : "days"} at sea</p> : null}
              <div className="flex items-baseline justify-between gap-4 pt-3">
                <p className="text-md font-medium text-ink">{port.city}<span className="ml-2 text-sm font-normal text-muted">{port.portName}</span></p>
                <span className="font-mono text-xs text-muted">Call {s.segmentSequence}</span>
              </div>
              <dl className="mt-1 grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-muted">Arrives</dt><dd className="tabular-nums text-ink">{s.arrivalDatetime ? dateTime(s.arrivalDatetime) : "Embarkation"}</dd></div>
                <div><dt className="text-muted">Departs</dt><dd className="tabular-nums text-ink">{s.departureDatetime ? dateTime(s.departureDatetime) : "Disembarkation"}</dd></div>
              </dl>
              {errors[s.segmentSequence] ? <p className="mt-2 text-sm text-danger" role="alert">{errors[s.segmentSequence]}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
