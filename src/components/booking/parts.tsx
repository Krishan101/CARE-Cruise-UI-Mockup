// Booking building blocks (Phase 8), controlled so the new-booking wizard (draft state) and the group workspace
// (live data) share them: cabin picker, occupancy board, package matrix, reservation form, statement view.
import * as React from "react";
import { DndContext, KeyboardSensor, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { GripVertical, MoreHorizontal, Printer } from "lucide-react";
import * as db from "@/mock/data";
import { stateroom, stateroomType, tripSummary, groupStatement, ship as shipOf } from "@/lib/derive";
import { bedsAvailable, entertainmentEligible, packageEligible } from "@/lib/rules";
import { date, dateRange, dateTime, money, titleCase, TODAY_ISO } from "@/lib/format";
import { DeckMap, type DeckCabin } from "@/components/domain/deck-map";
import { BedMeter } from "@/components/domain/bed-meter";
import { RouteLine, routeFromTrip } from "@/components/domain/route-line";
import { Logo } from "@/components/domain/logo";
import { Money } from "@/components/domain/money";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/choice";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuTrigger, Tooltip } from "@/components/ui/overlay";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/cn";
import { paxLine } from "./passenger";

// ================= Cabin picker =================
export function CabinPicker({ tripId, value, onChange, groupId }: { tripId: number; value: number[]; onChange: (ids: number[]) => void; groupId?: number }) {
  const trip = db.trips.find((t) => t.tripId === tripId)!;
  const rooms = db.staterooms.filter((r) => r.shipId === trip.shipId);
  const decks = [...new Set(rooms.map((r) => r.deckNumber))].sort((a, b) => a - b);
  const prices = new Map(db.tripStaterooms.filter((p) => p.tripId === tripId).map((p) => [p.stateroomId, p]));
  const bookedBy = new Map(db.stateroomBookings.filter((b) => b.tripId === tripId && b.status === "ACTIVE").map((b) => [b.stateroomId, b.groupId]));
  const firstDeck = decks.find((d) => rooms.some((r) => r.deckNumber === d && value.includes(r.stateroomId))) ?? decks.find((d) => rooms.some((r) => r.deckNumber === d && prices.has(r.stateroomId) && !bookedBy.has(r.stateroomId))) ?? decks[0];
  const [deck, setDeck] = React.useState(firstDeck);
  const nights = tripSummary(tripId).nights;
  const cabins: DeckCabin[] = rooms.filter((r) => r.deckNumber === deck).map((room) => {
    const p = prices.get(room.stateroomId); const by = bookedBy.get(room.stateroomId);
    const mine = by != null && by === groupId;
    return {
      room, price: p?.pricePerNightUsd, extra: p?.extraPricePerPaxNight,
      status: value.includes(room.stateroomId) || mine ? "selected" : by != null ? "booked" : p ? "available" : "unpriced",
      note: mine ? "Already booked by this group" : by != null ? `Booked by ${db.guestGroups.find((g) => g.groupId === by)?.groupName}` : p ? undefined : "Not offered on this trip",
    };
  });
  const beds = value.reduce((a, id) => a + stateroomType(stateroom(id).stateroomTypeId).numBeds, 0);
  const nightly = value.reduce((a, id) => a + (prices.get(id)?.pricePerNightUsd ?? 0), 0);
  return (
    <div>
      {/* Tabs and the running total each get a row, so neither wraps in the narrow booking sheet */}
      <div className="mb-4 flex flex-col items-start gap-3">
        <div role="tablist" aria-label="Deck" className="flex flex-wrap gap-1 rounded-sm bg-paper-2 p-1">
          {decks.map((d) => {
            const free = rooms.filter((r) => r.deckNumber === d && prices.has(r.stateroomId) && !bookedBy.has(r.stateroomId)).length;
            const sel = rooms.filter((r) => r.deckNumber === d && value.includes(r.stateroomId)).length;
            return (
              <button key={d} type="button" role="tab" aria-selected={d === deck} onClick={() => setDeck(d)}
                className={cn("whitespace-nowrap h-8 rounded-xs px-3 text-base transition-colors duration-(--dur-short)", d === deck ? "bg-surface font-medium text-ink shadow-card" : "text-ink-2 hover:text-ink")}>
                Deck {d} <span className="text-sm text-muted tabular-nums">{sel ? `${sel} picked` : `${free} free`}</span>
              </button>
            );
          })}
        </div>
        <p className="text-base text-ink-2 tabular-nums" aria-live="polite">{value.length} cabin{value.length === 1 ? "" : "s"}, {beds} bed{beds === 1 ? "" : "s"}, <Money value={nightly * nights} tween className="font-medium text-ink" /> for {nights} nights</p>
      </div>
      <DeckMap cabins={cabins} onToggle={(id) => { if (bookedBy.get(id) === groupId && groupId != null) return; onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]); }}
        title={<p className="text-md font-medium text-ink">Deck {deck}, {shipOf(trip.shipId).shipName}</p>} />
    </div>
  );
}

// ================= Occupancy board =================
export type Assignment = Record<number, number | undefined>;

export function OccupancyBoard({ tripId, cabins, members, assignment, onChange }: { tripId: number; cabins: number[]; members: number[]; assignment: Assignment; onChange: (a: Assignment) => void }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor));
  function move(pid: number, to: number | undefined) {
    if (to != null) {
      const occupants = members.filter((m) => assignment[m] === to && m !== pid);
      const err = bedsAvailable(tripId, to, [...occupants, pid]);
      if (err) { toast.error(`Cabin ${stateroom(to).cabinNumber} is full`, { description: err }); return; }
    }
    onChange({ ...assignment, [pid]: to });
  }
  function onDragEnd(e: DragEndEvent) {
    if (!e.over) return;
    const pid = Number(String(e.active.id).slice(2));
    const over = String(e.over.id);
    move(pid, over === "unassigned" ? undefined : Number(over.slice(2)));
  }
  const unassigned = members.filter((m) => assignment[m] == null || !cabins.includes(assignment[m]!));
  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="grid grid-cols-12 gap-4">
        <Zone id="unassigned" className="col-span-4 self-start" title="Not in a cabin yet" subtitle={unassigned.length ? `${unassigned.length} guest${unassigned.length === 1 ? "" : "s"}` : "Everyone has a cabin"}>
          {unassigned.map((pid) => <Chip key={pid} pid={pid} tripId={tripId} cabins={cabins} onMove={move} />)}
        </Zone>
        <div className="col-span-8 grid grid-cols-2 gap-4">
          {cabins.map((cid) => {
            const r = stateroom(cid); const t = stateroomType(r.stateroomTypeId);
            const inside = members.filter((m) => assignment[m] === cid);
            const lines = inside.map((m) => paxLine(m, tripId));
            return (
              <Zone key={cid} id={`c-${cid}`} title={<span><span className="font-mono">{r.cabinNumber}</span> <span className="font-normal text-ink-2">{t.typeName}</span></span>}
                subtitle={`Deck ${r.deckNumber}, ${titleCase(r.location)}`} footer={<BedMeter beds={t.numBeds} used={lines.filter((l) => !l.under5).length} underFive={lines.filter((l) => l.under5).length} />}>
                {inside.map((pid) => <Chip key={pid} pid={pid} tripId={tripId} cabins={cabins} onMove={move} current={cid} />)}
                {inside.length === 0 ? <p className="py-2 text-sm text-muted">Drag guests here</p> : null}
              </Zone>
            );
          })}
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">Drag a guest, or use the menu on a guest to move them with the keyboard. Children under 5 do not need a bed.</p>
    </DndContext>
  );
}

function Zone({ id, title, subtitle, footer, children, className }: { id: string; title: React.ReactNode; subtitle?: string; footer?: React.ReactNode; children: React.ReactNode; className?: string }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <section ref={setNodeRef} aria-label={typeof title === "string" ? title : undefined}
      className={cn("rounded-md border bg-surface p-4 transition-colors duration-(--dur-short)", isOver ? "border-sea bg-info-soft" : "border-rule", className)}>
      <header className="mb-3"><p className="text-base font-medium text-ink">{title}</p>{subtitle ? <p className="text-sm text-muted">{subtitle}</p> : null}</header>
      <div className="flex min-h-11 flex-col gap-1.5">{children}</div>
      {footer ? <div className="mt-3 border-t border-rule pt-3">{footer}</div> : null}
    </section>
  );
}

function Chip({ pid, tripId, cabins, onMove, current }: { pid: number; tripId: number; cabins: number[]; onMove: (pid: number, to: number | undefined) => void; current?: number }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: `p-${pid}` });
  const l = paxLine(pid, tripId);
  return (
    <div ref={setNodeRef} style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined}
      className={cn("flex h-10 items-center gap-2 rounded-sm border bg-surface pr-1 pl-1.5", isDragging ? "z-(--z-dropdown) border-navy-700 shadow-overlay" : "border-rule-strong")}>
      <button type="button" {...listeners} {...attributes} aria-label={`Drag ${l.name}`} className="inline-flex size-7 cursor-grab items-center justify-center rounded-xs text-muted hover:bg-paper-2 active:cursor-grabbing"><GripVertical className="size-4" aria-hidden /></button>
      <span className="min-w-0 flex-1 truncate text-base text-ink">{l.name}</span>
      <span className={cn("text-xs tabular-nums", l.under5 ? "font-medium text-sea" : "text-muted")}>{l.under5 ? `${l.age}, no bed` : `age ${l.age}`}</span>
      <Menu>
        <MenuTrigger asChild><Button id={`move-${pid}`} size="icon-sm" variant="ghost" aria-label={`Move ${l.name}`}><MoreHorizontal aria-hidden /></Button></MenuTrigger>
        {/* The chip remounts in its new cabin, so focus its fresh menu button after a move */}
        <MenuContent onCloseAutoFocus={(e) => { e.preventDefault(); requestAnimationFrame(() => document.getElementById(`move-${pid}`)?.focus()); }}>
          <MenuLabel>Move {l.name} to</MenuLabel>
          {cabins.map((c) => <MenuItem key={c} disabled={c === current} onSelect={() => onMove(pid, c)}>Cabin {stateroom(c).cabinNumber}</MenuItem>)}
          <MenuItem disabled={current == null} onSelect={() => onMove(pid, undefined)}>Not in a cabin</MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}

// ================= Package matrix =================
export const pkKey = (pid: number, pkg: number) => `${pid}:${pkg}`;
export function packageCost(pkgId: number, nights: number) { const p = db.packages.find((x) => x.packageId === pkgId)!; return p.pricingUnit === "PER_NIGHT" ? p.priceUsd * nights : p.priceUsd; }

export function PackageMatrix({ tripId, members, value, onChange, readOnly }: { tripId: number; members: number[]; value: Set<string>; onChange: (v: Set<string>) => void; readOnly?: boolean }) {
  const nights = tripSummary(tripId).nights;
  const toggle = (k: string) => { const n = new Set(value); n.has(k) ? n.delete(k) : n.add(k); onChange(n); };
  const total = [...value].reduce((a, k) => a + packageCost(Number(k.split(":")[1]), nights), 0);
  return (
    <div className="overflow-x-auto rounded-md border border-rule bg-surface">
      <Table>
        <THead><tr>
          <Th>Guest</Th>
          {db.packages.map((p) => <Th key={p.packageId} align="right" className="whitespace-normal"><span className="block text-balance">{p.packageName}</span><span className="block text-xs font-normal whitespace-nowrap text-muted">{money(p.priceUsd)} {p.pricingUnit === "PER_NIGHT" ? "a night" : "a trip"}{p.minAge ? `, ${p.minAge}+` : ""}</span></Th>)}
          <Th align="right">Guest total</Th>
        </tr></THead>
        <TBody>
          {members.map((pid) => {
            const l = paxLine(pid, tripId);
            const rowTotal = db.packages.filter((p) => value.has(pkKey(pid, p.packageId))).reduce((a, p) => a + packageCost(p.packageId, nights), 0);
            return (
              <Tr key={pid}>
                <Td className="whitespace-nowrap"><span className="block font-medium">{l.name}</span><span className="block text-sm text-muted">age {l.age}</span></Td>
                {db.packages.map((p) => {
                  const k = pkKey(pid, p.packageId); const why = packageEligible(pid, p.packageId, tripId);
                  const box = <Checkbox checked={value.has(k)} disabled={readOnly || (!!why && !value.has(k))} onCheckedChange={() => !readOnly && toggle(k)} aria-label={`${p.packageName} for ${l.name}${why ? `, ${why}` : ""}`} />;
                  return <Td key={p.packageId} align="right">{why && !value.has(k) ? <Tooltip content={why}><span className="inline-flex align-middle">{box}</span></Tooltip> : <span className="inline-flex align-middle">{box}</span>}</Td>;
                })}
                <Td align="right" className="font-medium"><Money value={rowTotal} /></Td>
              </Tr>
            );
          })}
          <Tr className="bg-paper-2 hover:bg-paper-2">
            <Td className="font-medium">Sold</Td>
            {db.packages.map((p) => <Td key={p.packageId} align="right" className="text-ink-2">{members.filter((m) => value.has(pkKey(m, p.packageId))).length}</Td>)}
            <Td align="right" className="font-medium"><Money value={total} tween /></Td>
          </Tr>
        </TBody>
      </Table>
      <p className="border-t border-rule px-4 py-2.5 text-sm text-muted">Whole trip, per guest aged 5 or over. Ages are checked on {date(tripSummary(tripId).startDate)}, the day the trip starts. {readOnly ? "Read only for a cancelled group." : "Hover a greyed box to see why."}</p>
    </div>
  );
}

// ================= Reservation form =================
export interface ResDraft { entertainmentId: number; datetime?: string; passengerIds: number[] }
export function ReservationForm({ tripId, members, onSubmit, submitLabel = "Add reservation" }: { tripId: number; members: number[]; onSubmit: (r: ResDraft) => void; submitLabel?: string }) {
  const [ent, setEnt] = React.useState("");
  const [when, setWhen] = React.useState("");
  const [who, setWho] = React.useState<number[]>([]);
  const [tried, setTried] = React.useState(false);
  const s = tripSummary(tripId);
  const eligible = (pid: number) => (ent ? entertainmentEligible(pid, Number(ent), tripId) : null);
  React.useEffect(() => { setWho(members.filter((m) => !eligible(m))); }, [ent, members.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  const whenErr = when && (when < (s.startDate ?? "") || when > (s.endDate ?? "9")) ? "Pick a time during the voyage." : undefined;
  function submit() {
    setTried(true);
    if (!ent || !who.length || whenErr) return;
    onSubmit({ entertainmentId: Number(ent), datetime: when || undefined, passengerIds: who });
    setEnt(""); setWhen(""); setTried(false);
  }
  const e = db.entertainment.find((x) => x.entertainmentId === Number(ent));
  return (
    <form noValidate onSubmit={(ev) => { ev.preventDefault(); submit(); }} className="flex flex-col gap-2">
      <Field id="res-ent" label="Activity" error={tried && !ent ? "Choose an activity." : undefined}>
        <Select value={ent} onValueChange={setEnt}>
          <SelectTrigger id="res-ent"><SelectValue placeholder="Choose" /></SelectTrigger>
          <SelectContent>{db.entertainment.map((x) => <SelectItem key={x.entertainmentId} value={String(x.entertainmentId)}>{x.entertainmentName}{x.feeUsd ? `, ${money(x.feeUsd)} at check-in` : ", included"}{x.minAge ? `, ${x.minAge}+` : ""}</SelectItem>)}</SelectContent>
        </Select>
      </Field>
      <Field id="res-when" label="Date and time" optional helper={`During the voyage, ${dateRange(s.startDate, s.endDate)}. Leave empty if not scheduled.`} error={whenErr}>
        <Input type="datetime-local" value={when} min={s.startDate} max={s.endDate} onChange={(ev) => setWhen(ev.target.value)} className="tabular-nums" />
      </Field>
      <fieldset>
        <legend className="mb-1 text-sm font-medium text-ink">Who is going</legend>
        <div className="flex flex-col">
          {members.map((pid) => {
            const why = eligible(pid); const l = paxLine(pid, tripId);
            return (
              <label key={pid} className={cn("flex min-h-10 items-center gap-3 text-base", why ? "cursor-not-allowed text-muted" : "cursor-pointer text-ink")}>
                <Checkbox checked={who.includes(pid)} disabled={!!why} onCheckedChange={(v) => setWho((w) => (v ? [...w, pid] : w.filter((x) => x !== pid)))} />
                {l.name}<span className="text-sm text-muted">{why ? `${why} for ${e?.entertainmentName}` : `age ${l.age}`}</span>
              </label>
            );
          })}
        </div>
        {tried && ent && !who.length ? <p className="text-xs text-danger">Choose at least one guest.</p> : null}
      </fieldset>
      <Button type="submit" variant="secondary" className="self-start">{submitLabel}</Button>
    </form>
  );
}

// ================= Statement =================
const KIND_LABEL = { cabin: "Cabins", surcharge: "Guest surcharges", package: "Packages", entertainment: "Entertainment fees", payment: "Payments", refund: "Refunds" } as const;

export function StatementView({ groupId, printable }: { groupId: number; printable?: boolean }) {
  const g = db.guestGroups.find((x) => x.groupId === groupId)!;
  const trip = db.trips.find((t) => t.tripId === g.tripId)!;
  const s = tripSummary(trip.tripId);
  const st = groupStatement(groupId);
  const lead = db.groupMembers.find((m) => m.groupId === groupId && m.isLead);
  const kinds = (Object.keys(KIND_LABEL) as (keyof typeof KIND_LABEL)[]).filter((k) => st.lines.some((l) => l.kind === k));
  return (
    <article className={cn("statement rounded-md border border-rule bg-surface p-10", printable && "print:border-0 print:p-0")} aria-label={`Statement for ${g.groupName}`}>
      <header className="flex items-start justify-between gap-8 border-b border-rule pb-6">
        <div>
          <Logo size="md" />
          <p className="mt-6 text-sm text-muted">Statement for</p>
          <h2 className="text-lg font-medium text-ink">{g.groupName}</h2>
          {lead ? <p className="text-base text-ink-2">Lead: {paxLine(lead.passengerId).name}</p> : null}
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-right text-sm">
          <dt className="text-muted">Voyage</dt><dd className="text-ink">{trip.tripName}</dd>
          <dt className="text-muted">Ship</dt><dd className="text-ink">{shipOf(trip.shipId).shipName}</dd>
          <dt className="text-muted">Dates</dt><dd className="text-ink tabular-nums">{dateRange(s.startDate, s.endDate)}</dd>
          <dt className="text-muted">Nights</dt><dd className="text-ink tabular-nums">{s.nights}</dd>
          <dt className="text-muted">Group ref.</dt><dd className="font-mono text-ink">GR-{String(groupId).padStart(5, "0")}</dd>
          <dt className="text-muted">Issued</dt><dd className="text-ink tabular-nums">{date(db.TODAY)}</dd>
        </dl>
      </header>
      {/* Labels are laid out for the screen width, so the route is left off the printed page */}
      <div className="mt-6 print:hidden"><RouteLine stops={routeFromTrip(trip.tripId)} variant="card" draw={false} /></div>
      {g.status === "CANCELLED" ? <p className="mt-6 rounded-sm bg-danger-soft px-4 py-2.5 text-base text-ink">Cancelled on {date(g.cancelledDate)}. {g.cancelReason}</p> : null}
      {kinds.map((k) => (
        <section key={k} className="mt-8 break-inside-avoid">
          <h3 className="mb-2 text-base font-medium text-ink">{KIND_LABEL[k]}</h3>
          <table className="w-full table-fixed border-collapse text-base tabular-nums">
            <colgroup><col className="w-1/2" /><col className="w-1/3" /><col /></colgroup>
            <tbody>
              {st.lines.filter((l) => l.kind === k).map((l, i) => (
                <tr key={i} className="border-b border-rule">
                  <td className="py-2 text-ink">{l.label}</td>
                  <td className="py-2 text-sm text-muted">{l.kind === "payment" || l.kind === "refund" ? date(l.detail) : l.detail}</td>
                  <td className="py-2 text-right text-ink">{l.amount < 0 ? `−${money(-l.amount)}` : money(l.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      <div className="break-inside-avoid">
      <footer className="mt-10 ml-auto max-w-sm">
        <dl className="grid grid-cols-2 gap-y-2 text-base tabular-nums">
          <dt className="text-ink-2">Charges</dt><dd className="text-right text-ink">{money(st.charges)}</dd>
          <dt className="text-ink-2">Paid</dt><dd className="text-right text-ink">−{money(st.paid)}</dd>
          {st.refunded ? (<><dt className="text-ink-2">Refunded</dt><dd className="text-right text-ink">{money(st.refunded)}</dd></>) : null}
          <dt className="border-t border-ink pt-2 font-medium text-ink">{st.balance < 0 ? "Credit due to guest" : "Balance due"}</dt>
          <dd className="border-t border-ink pt-2 text-right text-2xl font-semibold text-ink">{money(Math.abs(st.balance))}</dd>
        </dl>
      </footer>
      <p className="mt-10 text-xs text-muted">Charges follow the CARE statement rule: cabin nightly price times nights, per-guest surcharges for guests aged 5 or over, packages per night or per trip, entertainment fees charged at check-in, less payments. Generated {dateTime(`${TODAY_ISO}T${new Date().toTimeString().slice(0, 5)}`)}.</p>
      </div>
    </article>
  );
}

export function PrintButton() {
  return <Button variant="secondary" onClick={() => window.print()}><Printer aria-hidden />Print statement</Button>;
}
