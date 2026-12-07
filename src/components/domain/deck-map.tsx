// DeckMap: the staff app's moment (design.md 5.5). A plan view of one deck: stern on the left, bow on the right,
// port side (LEFT) on top, starboard (RIGHT) below. Location sets the fill (price ramp), status sits on top.
import * as React from "react";
import type { Stateroom, Location } from "@/mock/types";
import { stateroomType } from "@/lib/derive";
import { money, titleCase } from "@/lib/format";
import { cn } from "@/lib/cn";

export type CabinStatus = "available" | "selected" | "booked" | "unpriced" | "locked";
export interface DeckCabin { room: Stateroom; status: CabinStatus; price?: number; extra?: number; note?: string }

const locFill: Record<Location, string> = {
  FORWARD: "bg-loc-forward text-ink", AFTER: "bg-loc-after text-ink", LEFT: "bg-loc-left text-ink", RIGHT: "bg-loc-right text-white",
};
const statusLabel: Record<CabinStatus, string> = { available: "Available", selected: "Selected", booked: "Booked", unpriced: "Not priced for this trip", locked: "Unavailable" };

interface Pos { col: number; row: number }
interface Layout { pos: Map<number, Pos>; sideCols: number; rows: number }
/** Grid: 2 after columns | gap | side columns for left (top row) and right (bottom row) | gap | 2 forward columns.
 *  Grows when a deck has more than 12 cabins a side or more than 6 at an end, so edited ships still draw. */
function layout(cabins: DeckCabin[]): Layout {
  const by = (l: Location) => cabins.filter((c) => c.room.location === l).sort((a, b) => a.room.cabinNumber.localeCompare(b.room.cabinNumber, undefined, { numeric: true }));
  const after = by("AFTER"), left = by("LEFT"), right = by("RIGHT"), fwd = by("FORWARD");
  const sideCols = Math.max(12, left.length, right.length);
  const rows = Math.max(3, Math.ceil(after.length / 2), Math.ceil(fwd.length / 2));
  const pos = new Map<number, Pos>();
  after.forEach((c, i) => pos.set(c.room.stateroomId, { col: 1 + (i % 2), row: 1 + Math.floor(i / 2) }));
  left.forEach((c, i) => pos.set(c.room.stateroomId, { col: 4 + i, row: 1 }));
  right.forEach((c, i) => pos.set(c.room.stateroomId, { col: 4 + i, row: rows }));
  fwd.forEach((c, i) => pos.set(c.room.stateroomId, { col: 5 + sideCols + (i % 2), row: 1 + Math.floor(i / 2) }));
  return { pos, sideCols, rows };
}

interface DeckMapProps {
  cabins: DeckCabin[];
  onToggle?: (stateroomId: number) => void;
  surface?: "staff" | "portal";
  title?: React.ReactNode;
  className?: string;
  /** Show the "In this booking" legend entry (off on read-only previews). */
  selectable?: boolean;
  /** Which statuses can be clicked. Default: available and selected. Pricing also allows not priced. */
  interactive?: CabinStatus[];
  /** Legend label for the selected state. */
  selectedLabel?: string;
  /** Picture only: no legend and no cabin detail panel (the portal's "where is my cabin" view). */
  preview?: boolean;
}

export function DeckMap({ cabins, onToggle, surface = "staff", title, className, selectable = true, interactive = ["available", "selected"], selectedLabel = "In this booking", preview }: DeckMapProps) {
  const { pos, sideCols, rows } = React.useMemo(() => layout(cabins), [cabins]);
  const ordered = React.useMemo(() => [...cabins].sort((a, b) => {
    const pa = pos.get(a.room.stateroomId)!, pb = pos.get(b.room.stateroomId)!;
    return pa.row - pb.row || pa.col - pb.col;
  }), [cabins, pos]);
  const [focusId, setFocusId] = React.useState<number | undefined>(ordered[0]?.room.stateroomId);
  const [peekId, setPeekId] = React.useState<number | undefined>();
  const refs = React.useRef(new Map<number, HTMLButtonElement>());
  // When cells get narrow, show the cabin number without its deck prefix (the deck is in the title); labels stay full.
  const gridRef = React.useRef<HTMLDivElement>(null);
  // Below ~1000px the detail pane moves under the map so the cells keep a readable width
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [stack, setStack] = React.useState(false);
  React.useEffect(() => {
    if (!rootRef.current) return;
    const ro = new ResizeObserver(([e]) => setStack(e.contentRect.width < 1000));
    ro.observe(rootRef.current);
    return () => ro.disconnect();
  }, []);
  const [cellW, setCellW] = React.useState(60);
  React.useEffect(() => {
    if (!gridRef.current) return;
    const ro = new ResizeObserver(([e]) => setCellW((e.contentRect.width - 16 - (sideCols + 3) * 6) / (sideCols + 4)));
    ro.observe(gridRef.current);
    return () => ro.disconnect();
  }, [sideCols]);
  const short = cellW < 46;
  const shown = (r: Stateroom) => (short && r.cabinNumber.startsWith(String(r.deckNumber)) ? r.cabinNumber.slice(String(r.deckNumber).length) : r.cabinNumber);
  const peek = cabins.find((c) => c.room.stateroomId === (peekId ?? focusId));

  function move(fromId: number, dc: number, dr: number) {
    const p = pos.get(fromId)!;
    let best: number | undefined, bestScore = Infinity;
    for (const c of cabins) {
      const q = pos.get(c.room.stateroomId)!;
      const ddc = q.col - p.col, ddr = q.row - p.row;
      if (dc && Math.sign(ddc) !== dc) continue;
      if (dr && Math.sign(ddr) !== dr) continue;
      if (!dc && !dr) continue;
      const score = dc ? Math.abs(ddc) + Math.abs(ddr) * 6 : Math.abs(ddr) + Math.abs(ddc) * 0.6;
      if ((dc && ddc === 0) || (dr && ddr === 0)) continue;
      if (score < bestScore) { bestScore = score; best = c.room.stateroomId; }
    }
    if (best != null) { setFocusId(best); refs.current.get(best)?.focus(); }
  }

  function onKey(e: React.KeyboardEvent, c: DeckCabin) {
    const id = c.room.stateroomId;
    const map: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
    if (map[e.key]) { e.preventDefault(); move(id, ...map[e.key]); }
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const t = e.key === "Home" ? ordered[0] : ordered[ordered.length - 1];
      setFocusId(t.room.stateroomId); refs.current.get(t.room.stateroomId)?.focus();
    }
  }

  const selectedRing = surface === "portal" ? "ring-brass" : "ring-focus";

  return (
    <div ref={rootRef} className={cn("flex gap-6", stack && "flex-col gap-4", className)}>
      <div className="min-w-0 flex-1">
        {title ? <div className="mb-3">{title}</div> : null}
        <div className="overflow-x-auto"><div className="relative pt-12 pr-20 pb-12 pl-6" style={{ minWidth: (sideCols + 4) * 28 + (sideCols + 3) * 6 + 120 }}>
          {/* Hull outline: flat stern left, bow right. The bow is a fixed 120px so the forward cabins keep the same
              clearance from the curve at every width; the straight hull stretches. */}
          <div className="absolute inset-x-0 top-8 bottom-8 flex" aria-hidden>
            <div className="flex-1 rounded-l-md border border-r-0 border-rule-strong bg-paper-2" />
            <svg viewBox="0 0 120 100" preserveAspectRatio="none" className="h-full w-30 shrink-0">
              <path d="M0 0 Q92 4 119.5 50 Q92 96 0 100 Z" fill="var(--color-paper-2)" />
              <path d="M0 0.5 Q92 4 119.5 50 Q92 96 0 99.5" fill="none" stroke="var(--color-rule-strong)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <span className="absolute top-0 left-2 text-xs text-muted">Stern</span>
          <span className="absolute top-0 right-6 text-xs text-muted">Bow</span>
          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 text-xs text-muted">Starboard side, right</span>
          <span className="absolute top-0 left-1/2 -translate-x-1/2 text-xs text-muted">Port side, left</span>
          <div
            ref={gridRef}
            role="grid"
            aria-label="Deck plan"
            className="relative grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(2, minmax(0,1fr)) 8px repeat(${sideCols}, minmax(0,1fr)) 8px repeat(2, minmax(0,1fr))`, gridTemplateRows: `repeat(${rows}, 40px)` }}
          >
            <div className="pointer-events-none flex items-center" style={{ gridColumn: `4 / ${4 + sideCols}`, gridRow: `2 / ${rows}` }} aria-hidden>
              <span className="h-px w-full border-t border-dashed border-rule-strong" />
            </div>
            {ordered.map((c) => {
              const p = pos.get(c.room.stateroomId)!;
              const id = c.room.stateroomId;
              const canClick = interactive.includes(c.status);
              const type = stateroomType(c.room.stateroomTypeId);
              return (
                <button
                  key={id}
                  ref={(el) => { if (el) refs.current.set(id, el); else refs.current.delete(id); }}
                  type="button"
                  role="gridcell"
                  tabIndex={focusId === id ? 0 : -1}
                  aria-disabled={!canClick || !onToggle || undefined}
                  aria-pressed={c.status === "selected"}
                  aria-label={`Cabin ${c.room.cabinNumber}, ${type.typeName}, ${titleCase(c.room.location)}, ${statusLabel[c.status]}${c.price ? `, ${money(c.price)} per night` : ""}`}
                  onFocus={() => setFocusId(id)}
                  onMouseEnter={() => setPeekId(id)}
                  onMouseLeave={() => setPeekId(undefined)}
                  onKeyDown={(e) => onKey(e, c)}
                  onClick={() => canClick && onToggle?.(id)}
                  style={{ gridColumn: p.col, gridRow: p.row }}
                  className={cn(
                    "relative min-w-0 rounded-xs font-mono text-xs font-medium tabular-nums",
                    "transition-[box-shadow,transform,background-color] duration-(--dur-short) ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    c.status === "available" && cn(locFill[c.room.location], "hover:ring-2 hover:ring-ink-2 active:translate-y-px", onToggle ? "cursor-pointer" : "cursor-default"),
                    c.status === "selected" && cn("bg-navy-700 text-white ring-2 ring-offset-2 ring-offset-paper-2 active:translate-y-px", selectedRing),
                    c.status === "booked" && "hatch cursor-not-allowed text-muted",
                    c.status === "unpriced" && cn("border border-dashed border-rule-strong bg-surface text-muted", canClick && onToggle ? "cursor-pointer hover:border-ink-2 hover:text-ink" : "cursor-not-allowed"),
                    c.status === "locked" && cn(locFill[c.room.location], "cursor-not-allowed opacity-55"),
                  )}
                >
                  {shown(c.room)}
                </button>
              );
            })}
          </div>
        </div></div>
        {!preview ? <Legend surface={surface} selectable={selectable} selectedLabel={selectedLabel} /> : null}
      </div>
      {!preview ? <CabinPeek cabin={peek} wide={stack} /> : null}
    </div>
  );
}

function Legend({ surface, selectable, selectedLabel }: { surface: "staff" | "portal"; selectable: boolean; selectedLabel: string }) {
  const sw = "inline-block size-3.5 rounded-xs";
  return (
    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-2 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-1.5">
      <span className="text-muted">Price rises</span>
      <span><i className={cn(sw, "bg-loc-forward")} /> Forward</span>
      <span><i className={cn(sw, "bg-loc-after")} /> After</span>
      <span><i className={cn(sw, "bg-loc-left")} /> Left</span>
      <span><i className={cn(sw, "bg-loc-right")} /> Right</span>
      {selectable ? <span className="ml-3"><i className={cn(sw, "bg-navy-700 ring-2 ring-offset-1", surface === "portal" ? "ring-brass" : "ring-focus")} /> {selectedLabel}</span> : null}
      <span><i className={cn(sw, "hatch")} /> Booked</span>
      <span><i className={cn(sw, "border border-dashed border-rule-strong bg-surface")} /> Not priced</span>
    </div>
  );
}

function CabinPeek({ cabin, wide }: { cabin?: DeckCabin; wide?: boolean }) {
  if (!cabin) return wide ? <p className="text-sm text-muted">Point at or focus a cabin to see its details.</p> : <aside className="w-60 shrink-0" />;
  const t = stateroomType(cabin.room.stateroomTypeId);
  if (wide) return (
    <aside className="flex flex-wrap items-baseline gap-x-6 gap-y-1 rounded-md border border-rule bg-surface px-4 py-3 text-sm" aria-live="polite">
      <span className="font-mono text-md font-medium text-ink">{cabin.room.cabinNumber}</span>
      <span className="text-ink">{t.typeName}</span>
      <span className="text-ink-2">{titleCase(cabin.room.location)}, deck {cabin.room.deckNumber}</span>
      <span className="text-ink-2 tabular-nums">{t.numBeds} bed{t.numBeds === 1 ? "" : "s"}, {t.sizeSqft} sq ft</span>
      <span className="text-ink tabular-nums">{cabin.price != null ? `${money(cabin.price)} a night` : "Not priced"}{cabin.extra ? `, +${money(cabin.extra)} a guest` : ""}</span>
    </aside>
  );
  return (
    <aside className="w-60 shrink-0 self-start rounded-md border border-rule bg-surface p-4" aria-live="polite">
      <p className="font-mono text-xs text-muted">Cabin</p>
      <p className="font-mono text-xl font-medium text-ink">{cabin.room.cabinNumber}</p>
      <p className="mt-1 text-base text-ink">{t.typeName}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <dt className="text-muted">Location</dt><dd className="text-ink">{titleCase(cabin.room.location)}</dd>
        <dt className="text-muted">Deck</dt><dd className="tabular-nums text-ink">{cabin.room.deckNumber}</dd>
        <dt className="text-muted">Beds, 5+</dt><dd className="tabular-nums text-ink">{t.numBeds}</dd>
        <dt className="text-muted">Size</dt><dd className="tabular-nums text-ink">{t.sizeSqft} sq ft</dd>
        <dt className="text-muted">Balconies</dt><dd className="tabular-nums text-ink">{t.numBalconies}</dd>
        <dt className="text-muted">Per night</dt><dd className="tabular-nums text-ink">{cabin.price != null ? money(cabin.price) : "Not priced"}</dd>
        {cabin.extra ? (<><dt className="text-muted">Per guest</dt><dd className="tabular-nums text-ink">+{money(cabin.extra)}</dd></>) : null}
      </dl>
      <p className="mt-3 border-t border-rule pt-3 text-sm text-ink-2">{cabin.note ?? statusLabel[cabin.status]}</p>
    </aside>
  );
}
