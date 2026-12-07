// New booking wizard (Phase 8): trip, lead passenger, group and members, cabins, occupancy, packages,
// entertainment, payment, review. Every handoff rule is checked at the step it belongs to; nothing is written
// until the agent confirms on the review step.
import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ArrowLeft, ArrowRight, Check, Crown, X } from "lucide-react";
import * as db from "@/mock/data";
import type { PaymentMethod } from "@/mock/types";
import { mutate, nextId, useDb } from "@/mock/store";
import { stateroom, stateroomType, tripSummary, ship as shipOf } from "@/lib/derive";
import { oneGroupPerTrip } from "@/lib/rules";
import { dateRange, dateTime, money, nights as fmtNights, titleCase, TODAY_ISO } from "@/lib/format";
import { PageHeader } from "@/components/domain/page-header";
import { RouteLine, routeFromTrip } from "@/components/domain/route-line";
import { EmptyState } from "@/components/domain/states";
import { Money } from "@/components/domain/money";
import { PassengerPicker, paxLine } from "@/components/booking/passenger";
import { CabinPicker, OccupancyBoard, PackageMatrix, ReservationForm, packageCost, type Assignment, type ResDraft } from "@/components/booking/parts";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, InputAddon } from "@/components/ui/input";
import { Radio, RadioGroup } from "@/components/ui/choice";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/cn";

const STEPS = ["Voyage", "Lead passenger", "Group", "Cabins", "Who sleeps where", "Packages", "Entertainment", "Payment", "Review"] as const;
const GROUP_TYPES = ["FAMILY", "FRIENDS", "COUPLE", "SOLO", "OTHER"];

interface Draft {
  tripId?: number; leadId?: number; groupName: string; groupType: string; members: number[]; cabins: number[];
  assignment: Assignment; packages: Set<string>; reservations: ResDraft[]; payAmount: string; payMethod: PaymentMethod;
}

export function NewBookingPage() {
  useDb();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [step, setStep] = React.useState(0);
  const [d, setD] = React.useState<Draft>(() => ({ tripId: params.get("trip") ? Number(params.get("trip")) : undefined, groupName: "", groupType: "FAMILY", members: [], cabins: [], assignment: {}, packages: new Set(), reservations: [], payAmount: "", payMethod: "CREDIT" }));
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const [tried, setTried] = React.useState(false);

  const s = d.tripId ? tripSummary(d.tripId) : undefined;
  const nights = s?.nights ?? 0;
  const age5 = d.members.filter((m) => !paxLine(m, d.tripId).under5).length;
  const beds = d.cabins.reduce((a, id) => a + stateroomType(stateroom(id).stateroomTypeId).numBeds, 0);
  const unplaced = d.members.filter((m) => d.assignment[m] == null || !d.cabins.includes(d.assignment[m]!));
  const est = estimate(d, nights);
  const payErr = !d.payAmount.trim() ? undefined
    : !/^\d+(\.\d{1,2})?$/.test(d.payAmount.trim()) || Number(d.payAmount) <= 0 ? "Enter an amount above 0, or leave empty."
    : Number(d.payAmount) > est.total ? `More than the ${money(est.total)} estimate. Take the rest later, after any extras.` : undefined;
  // Rule 1: a passenger can be in only one active group per trip. Rechecked whenever the voyage or members change.
  const clashOf = (pid?: number) => (pid && d.tripId ? oneGroupPerTrip(pid, d.tripId) : null);
  const memberClash = d.members.map(clashOf).find(Boolean) ?? null;

  // What blocks each step (shown under the step, and on Next)
  const blockers: (string | null)[] = [
    !d.tripId ? "Choose a voyage." : null,
    !d.leadId ? "Choose or create the lead passenger." : clashOf(d.leadId),
    !d.groupName.trim() ? "Name the group." : memberClash,
    !d.cabins.length ? "Book at least one cabin." : beds < age5 ? `${age5} guests aged 5 or over need ${age5} beds; these cabins have ${beds}. Add a cabin.` : null,
    unplaced.length ? `Put ${unplaced.length} more guest${unplaced.length === 1 ? "" : "s"} in a cabin.` : null,
    null, null,
    payErr ?? null,
    null,
  ];
  const firstBlocked = blockers.findIndex((b, i) => i < step && b);

  function next() {
    setTried(true);
    if (blockers[step]) return;
    setTried(false);
    setStep((x) => Math.min(STEPS.length - 1, x + 1));
  }
  function pickTrip(id: number) {
    if (id === d.tripId) return;
    // Changing the voyage clears anything tied to the old one, including a lead who is already sailing on it
    const leadClash = d.leadId ? oneGroupPerTrip(d.leadId, id) : null;
    if (leadClash) toast.error("Lead passenger removed", { description: leadClash });
    const keep = d.leadId && !leadClash ? [d.leadId] : [];
    set({ tripId: id, leadId: keep[0], cabins: [], assignment: {}, packages: new Set(), reservations: [], members: keep });
  }
  function pickLead(id: number) {
    const p = db.passengers.find((x) => x.passengerId === id)!;
    set({ leadId: id, members: [id, ...d.members.filter((m) => m !== id)], groupName: d.groupName || `${p.lastName} ${d.groupType === "FAMILY" ? "family" : "group"}` });
  }

  function confirm() {
    const bad = firstBlocked >= 0 ? firstBlocked : blockers.findIndex(Boolean);
    if (bad >= 0 && bad < STEPS.length - 1) { setStep(bad); setTried(true); toast.error(`Step ${bad + 1} needs attention`, { description: blockers[bad] ?? undefined }); return; }
    const groupId = nextId(db.guestGroups, "groupId");
    mutate(() => {
      db.guestGroups.push({ groupId, tripId: d.tripId!, groupName: d.groupName.trim(), groupType: d.groupType, status: "ACTIVE" });
      for (const m of d.members) db.groupMembers.push({ groupId, passengerId: m, isLead: m === d.leadId });
      for (const c of d.cabins) db.stateroomBookings.push({ tripId: d.tripId!, stateroomId: c, groupId, bookingDate: TODAY_ISO, status: "ACTIVE" });
      for (const m of d.members) { const c = d.assignment[m]; if (c != null) db.cabinOccupancy.push({ tripId: d.tripId!, stateroomId: c, passengerId: m }); }
      for (const k of d.packages) { const [pid, pkg] = k.split(":").map(Number); db.passengerPackages.push({ passengerId: pid, tripId: d.tripId!, packageId: pkg, purchaseDate: TODAY_ISO }); }
      for (const r of d.reservations) {
        const reservationId = nextId(db.entReservations, "reservationId");
        db.entReservations.push({ reservationId, groupId, entertainmentId: r.entertainmentId, reservationDatetime: r.datetime });
        for (const pid of r.passengerIds) db.entReservationGuests.push({ reservationId, passengerId: pid });
      }
      if (d.payAmount.trim() && !payErr) db.payments.push({ paymentId: nextId(db.payments, "paymentId"), groupId, paymentDate: TODAY_ISO, amountUsd: Number(d.payAmount), paymentMethod: d.payMethod, paymentType: "PAYMENT" });
    });
    toast.success(`Booking confirmed for ${d.groupName.trim()}`, { description: `${d.cabins.length} cabin${d.cabins.length === 1 ? "" : "s"} on ${db.trips.find((t) => t.tripId === d.tripId)?.tripName}.` });
    nav(`/staff/groups/${groupId}`);
  }

  const onSale = db.trips.filter((t) => t.status === "ON_SALE");
  return (
    // Fill the viewport so the action bar sits at the bottom even on short steps
    <div className="flex flex-col" style={{ minHeight: "calc(100vh - var(--topbar-h) - 4rem)" }}>
      <PageHeader title="New booking" context={d.tripId ? `${db.trips.find((t) => t.tripId === d.tripId)?.tripName}, ${dateRange(s?.startDate, s?.endDate)}, ${fmtNights(nights)}` : "Nine steps. Nothing is saved until you confirm on the last one."} />
      <Stepper step={step} blockers={blockers} onGo={(i) => { if (i <= step || blockers.slice(0, i).every((b) => !b)) { setStep(i); setTried(false); } }} />

      <div className="mt-8 flex-1">
        {step === 0 ? (
          onSale.length === 0 ? <EmptyState title="No voyages are on sale" body="A trip planner has to price cabins and put a trip on sale first." /> : (
            <div className="grid grid-cols-3 gap-4" role="radiogroup" aria-label="Voyage">
              {onSale.map((t, i) => {
                const ts = tripSummary(t.tripId); const selected = d.tripId === t.tripId;
                const free = db.tripStaterooms.filter((p) => p.tripId === t.tripId && !db.stateroomBookings.some((b) => b.tripId === t.tripId && b.stateroomId === p.stateroomId && b.status === "ACTIVE")).length;
                return (
                  <button key={t.tripId} type="button" role="radio" aria-checked={selected} onClick={() => pickTrip(t.tripId)}
                    // Radio pattern: one tab stop, arrow keys move and select
                    tabIndex={selected || (!d.tripId && i === 0) ? 0 : -1}
                    onKeyDown={(e) => {
                      const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                      if (!step) return;
                      e.preventDefault();
                      const n = onSale[(i + step + onSale.length) % onSale.length];
                      pickTrip(n.tripId);
                      (e.currentTarget.parentElement?.children[(i + step + onSale.length) % onSale.length] as HTMLElement | undefined)?.focus();
                    }}
                    className={cn("rounded-md border bg-surface p-5 text-left transition-[border-color,box-shadow] duration-(--dur-short) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", selected ? "border-navy-700 ring-1 ring-navy-700" : "border-rule hover:border-rule-strong")}>
                    <div className="flex items-start justify-between gap-3"><p className="text-md font-medium text-ink">{t.tripName}</p>{selected ? <Check className="size-4 text-sea" aria-hidden /> : null}</div>
                    <p className="text-base text-ink-2">{shipOf(t.shipId).shipName}, {dateRange(ts.startDate, ts.endDate)}</p>
                    <p className="text-sm text-muted tabular-nums">{fmtNights(ts.nights)}, {free} cabins free</p>
                    <div className="mt-4"><RouteLine stops={routeFromTrip(t.tripId)} variant="card" draw={false} /></div>
                  </button>
                );
              })}
            </div>
          )
        ) : null}

        {step === 1 ? (
          <div className="grid grid-cols-2 gap-8">
            <div className="rounded-md border border-rule bg-surface p-6"><PassengerPicker tripId={d.tripId} exclude={d.leadId ? [d.leadId] : []} onPick={pickLead} label="Find the lead passenger" autoFocus /></div>
            <div>
              {d.leadId ? <PersonCard pid={d.leadId} tripId={d.tripId} lead /> : <EmptyState title="No lead passenger yet" body="The lead is the main contact. They receive the statement and the portal login." />}
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid grid-cols-2 gap-8">
            <div className="flex flex-col gap-4">
              <section className="rounded-md border border-rule bg-surface p-6">
                <div className="grid grid-cols-2 gap-x-4">
                  <Field id="g-name" label="Group name" error={tried && !d.groupName.trim() ? "Name the group." : undefined}
                    helper={d.tripId && db.guestGroups.some((g) => g.tripId === d.tripId && g.status === "ACTIVE" && g.groupName.toLowerCase() === d.groupName.trim().toLowerCase()) ? "Another group on this voyage has this name. Add something to tell them apart." : undefined}><Input value={d.groupName} onChange={(e) => set({ groupName: e.target.value })} /></Field>
                  <Field id="g-type" label="Group type" optional>
                    <Select value={d.groupType} onValueChange={(v) => set({ groupType: v })}>
                      <SelectTrigger id="g-type"><SelectValue /></SelectTrigger>
                      <SelectContent>{GROUP_TYPES.map((x) => <SelectItem key={x} value={x}>{titleCase(x)}</SelectItem>)}</SelectContent>
                    </Select>
                  </Field>
                </div>
              </section>
              <section className="rounded-md border border-rule bg-surface p-6">
                <PassengerPicker tripId={d.tripId} exclude={d.members} onPick={(id) => set({ members: [...d.members, id] })} label="Add another member" />
              </section>
            </div>
            <section aria-labelledby="mem-h">
              <h2 id="mem-h" className="mb-3 text-md font-medium text-ink">{d.members.length} member{d.members.length === 1 ? "" : "s"}, {age5} need{age5 === 1 ? "s" : ""} a bed</h2>
              <ul className="flex list-none flex-col gap-2 p-0">
                {d.members.map((m) => (
                  <li key={m}><PersonCard pid={m} tripId={d.tripId} lead={m === d.leadId} onRemove={m === d.leadId ? undefined : () => set({ members: d.members.filter((x) => x !== m), assignment: { ...d.assignment, [m]: undefined } })} /></li>
                ))}
              </ul>
            </section>
          </div>
        ) : null}

        {step === 3 && d.tripId ? (
          <div className="rounded-md border border-rule bg-surface p-6">
            <p className={cn("mb-4 rounded-sm px-4 py-2.5 text-base", beds >= age5 && d.cabins.length ? "bg-success-soft text-ink" : "bg-paper-2 text-ink-2")} aria-live="polite">
              {d.members.length} guests, {age5} aged 5 or over. Selected cabins have {beds} bed{beds === 1 ? "" : "s"}{beds >= age5 && d.cabins.length ? ", enough for everyone." : `; ${Math.max(0, age5 - beds)} more needed.`}
            </p>
            <CabinPicker tripId={d.tripId} value={d.cabins} onChange={(ids) => set({ cabins: ids, assignment: Object.fromEntries(Object.entries(d.assignment).map(([k, v]) => [k, v != null && ids.includes(v) ? v : undefined])) })} />
          </div>
        ) : null}

        {step === 4 && d.tripId ? (
          <div>
            <div className="mb-4 flex justify-end"><Button variant="secondary" onClick={() => set({ assignment: autoAssign(d) })}>Fill cabins in order</Button></div>
            <OccupancyBoard tripId={d.tripId} cabins={d.cabins} members={d.members} assignment={d.assignment} onChange={(a) => set({ assignment: a })} />
          </div>
        ) : null}

        {step === 5 && d.tripId ? <PackageMatrix tripId={d.tripId} members={d.members} value={d.packages} onChange={(v) => set({ packages: v })} /> : null}

        {step === 6 && d.tripId ? (
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2">
              {d.reservations.length === 0 ? <EmptyState title="No reservations yet" body="Optional. Reserve activities now or later from the group's page." /> : (
                <ul className="flex list-none flex-col gap-2 p-0">
                  {d.reservations.map((r, i) => { const e = db.entertainment.find((x) => x.entertainmentId === r.entertainmentId)!; return (
                    <li key={i} className="flex items-center justify-between gap-4 rounded-md border border-rule bg-surface px-4 py-3">
                      <span><span className="block text-base font-medium text-ink">{e.entertainmentName}</span><span className="block text-sm text-ink-2">{r.datetime ? dateTime(r.datetime) : "Not scheduled"}, {r.passengerIds.map((p) => paxLine(p).name).join(", ")}</span></span>
                      <Button size="icon-sm" variant="ghost" aria-label={`Remove ${e.entertainmentName}`} onClick={() => set({ reservations: d.reservations.filter((_, n) => n !== i) })}><X aria-hidden /></Button>
                    </li>
                  ); })}
                </ul>
              )}
            </div>
            <aside className="self-start rounded-md border border-rule bg-surface p-5"><h3 className="mb-3 text-md font-medium text-ink">Reserve an activity</h3><ReservationForm tripId={d.tripId} members={d.members} onSubmit={(r) => set({ reservations: [...d.reservations, r] })} /></aside>
          </div>
        ) : null}

        {step === 7 ? (
          <div className="grid grid-cols-2 gap-8">
            <section className="rounded-md border border-rule bg-surface p-6">
              <h2 className="text-md font-medium text-ink">Take a payment now</h2>
              <p className="mt-1 text-base text-ink-2">Optional. The group can pay the rest later, in as many parts as needed.</p>
              <div className="mt-4 flex flex-col gap-2">
                <Field id="w-pay" label="Amount" optional error={payErr}><InputAddon before="$" inputMode="decimal" value={d.payAmount} onChange={(e) => set({ payAmount: e.target.value })} /></Field>
                <div className="-mt-1 flex gap-2"><Button size="sm" variant="secondary" onClick={() => set({ payAmount: est.total.toFixed(2) })}>Full amount</Button><Button size="sm" variant="secondary" onClick={() => set({ payAmount: (Math.round(est.total * 25) / 100).toFixed(2) })}>25% deposit</Button></div>
                <fieldset className="mt-2"><legend className="mb-1.5 text-sm font-medium text-ink">Method</legend>
                  <RadioGroup value={d.payMethod} onValueChange={(v) => set({ payMethod: v as PaymentMethod })} className="grid-cols-4" aria-label="Method">
                    {(["CREDIT", "DEBIT", "CASH", "WALLET"] as PaymentMethod[]).map((m) => <label key={m} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-base"><Radio value={m} />{titleCase(m)}</label>)}
                  </RadioGroup>
                </fieldset>
              </div>
            </section>
            <EstimateCard est={est} pay={Number(d.payAmount) || 0} />
          </div>
        ) : null}

        {step === 8 && d.tripId ? (
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2 flex flex-col gap-4">
              {firstBlocked >= 0 ? <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-base text-ink">Step {firstBlocked + 1}, {STEPS[firstBlocked]}: {blockers[firstBlocked]}</p> : null}
              <ReviewRow title="Voyage" onEdit={() => setStep(0)}>{db.trips.find((t) => t.tripId === d.tripId)?.tripName}, {shipOf(db.trips.find((t) => t.tripId === d.tripId)!.shipId).shipName}, {dateRange(s?.startDate, s?.endDate)}</ReviewRow>
              <ReviewRow title="Group" onEdit={() => setStep(2)}>{d.groupName} ({titleCase(d.groupType)}), lead {d.leadId ? paxLine(d.leadId).name : "not set"}, {d.members.length} guests</ReviewRow>
              <ReviewRow title="Cabins and guests" onEdit={() => setStep(4)}>
                <ul className="list-none space-y-1 p-0">{d.cabins.map((c) => <li key={c}><span className="font-mono">{stateroom(c).cabinNumber}</span> {stateroomType(stateroom(c).stateroomTypeId).typeName}: {d.members.filter((m) => d.assignment[m] === c).map((m) => paxLine(m).name).join(", ") || "nobody yet"}</li>)}</ul>
              </ReviewRow>
              <ReviewRow title="Packages" onEdit={() => setStep(5)}>{d.packages.size ? `${d.packages.size} package${d.packages.size === 1 ? "" : "s"} for ${new Set([...d.packages].map((k) => k.split(":")[0])).size} guests` : "None"}</ReviewRow>
              <ReviewRow title="Entertainment" onEdit={() => setStep(6)}>{d.reservations.length ? d.reservations.map((r) => db.entertainment.find((x) => x.entertainmentId === r.entertainmentId)!.entertainmentName).join(", ") : "None"}</ReviewRow>
              <ReviewRow title="Payment now" onEdit={() => setStep(7)}>{d.payAmount.trim() && !payErr ? `${money(Number(d.payAmount))} by ${titleCase(d.payMethod).toLowerCase()}` : "None"}</ReviewRow>
            </div>
            <EstimateCard est={est} pay={Number(d.payAmount) || 0} />
          </div>
        ) : null}

        {tried && blockers[step] ? <p role="alert" className="mt-4 text-base text-danger">{blockers[step]}</p> : null}
      </div>

      <footer className="sticky bottom-0 z-(--z-sticky) -mx-8 mt-10 -mb-8 border-t border-rule bg-surface">
        <div className="flex h-16 items-center justify-between px-8">
          <Button variant="ghost" disabled={step === 0} onClick={() => { setStep((x) => x - 1); setTried(false); }}><ArrowLeft aria-hidden />Back</Button>
          <p className="text-sm text-muted">Step {step + 1} of {STEPS.length}{d.tripId ? <>, estimate <Money value={est.total} tween className="font-medium text-ink" /></> : null}</p>
          {step < STEPS.length - 1
            ? <Button variant="primary" onClick={next}>{step === 5 || step === 6 || step === 7 ? "Continue" : `Next: ${STEPS[step + 1]}`}<ArrowRight aria-hidden /></Button>
            : <Button variant="primary" disabled={firstBlocked >= 0} onClick={confirm}><Check aria-hidden />Confirm booking</Button>}
        </div>
      </footer>
    </div>
  );
}

function Stepper({ step, blockers, onGo }: { step: number; blockers: (string | null)[]; onGo: (i: number) => void }) {
  return (
    <nav aria-label="Booking steps">
      <ol className="flex list-none gap-1 p-0">
        {STEPS.map((label, i) => {
          const done = i < step && !blockers[i];
          const current = i === step;
          const reachable = i <= step || blockers.slice(0, i).every((b) => !b);
          return (
            <li key={label} className="flex-1">
              <button type="button" onClick={() => onGo(i)} disabled={!reachable} aria-current={current ? "step" : undefined}
                className={cn("flex w-full flex-col items-start gap-1 border-t-2 pt-2 text-left transition-colors duration-(--dur-short)",
                  current ? "border-sea" : done ? "border-navy-700" : i < step ? "border-danger" : "border-rule-strong", !reachable && "cursor-not-allowed opacity-55")}>
                <span className={cn("flex items-center gap-1.5 font-mono text-xs", current ? "text-sea" : done ? "text-ink-2" : "text-muted")}>{done ? <Check className="size-3.5" aria-hidden /> : null}{i + 1}</span>
                <span className={cn("text-sm", current ? "font-medium text-ink" : "text-ink-2")}>{label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function PersonCard({ pid, tripId, lead, onRemove }: { pid: number; tripId?: number; lead?: boolean; onRemove?: () => void }) {
  const p = db.passengers.find((x) => x.passengerId === pid)!; const l = paxLine(pid, tripId);
  return (
    <div className="flex items-center justify-between gap-4 rounded-md border border-rule bg-surface px-4 py-3">
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-base font-medium text-ink">{l.name}{lead ? <span className="inline-flex items-center gap-1 text-sm font-normal text-ink-2"><Crown className="size-4 text-brass-ink" aria-hidden />Lead</span> : null}</span>
        <span className="block truncate text-sm text-muted">age {l.age}{tripId ? " at sailing" : ""}{l.under5 ? ", no bed needed" : ""}, {p.email}</span>
      </span>
      {onRemove ? <Button size="icon-sm" variant="ghost" aria-label={`Remove ${l.name}`} onClick={onRemove}><X aria-hidden /></Button> : null}
    </div>
  );
}

function ReviewRow({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <section className="flex items-start justify-between gap-6 rounded-md border border-rule bg-surface px-5 py-4">
      <div><h3 className="text-sm text-muted">{title}</h3><div className="mt-1 text-base text-ink">{children}</div></div>
      <Button size="sm" variant="ghost" onClick={onEdit}>Edit</Button>
    </section>
  );
}

interface Estimate { lines: [string, number][]; total: number }
function estimate(d: Draft, nights: number): Estimate {
  if (!d.tripId) return { lines: [], total: 0 };
  const lines: [string, number][] = [];
  let cabins = 0, sur = 0;
  for (const c of d.cabins) {
    const p = db.tripStaterooms.find((x) => x.tripId === d.tripId && x.stateroomId === c);
    if (!p) continue;
    cabins += p.pricePerNightUsd * nights;
    if (p.extraPricePerPaxNight) sur += p.extraPricePerPaxNight * nights * d.members.filter((m) => d.assignment[m] === c && !paxLine(m, d.tripId).under5).length;
  }
  const pk = [...d.packages].reduce((a, k) => a + packageCost(Number(k.split(":")[1]), nights), 0);
  lines.push([`Cabins, ${nights} nights`, cabins]);
  if (sur) lines.push(["Guest surcharges", sur]);
  if (pk) lines.push(["Packages", pk]);
  return { lines, total: cabins + sur + pk };
}

function EstimateCard({ est, pay }: { est: Estimate; pay: number }) {
  return (
    <aside className="self-start rounded-md border border-rule bg-surface p-6">
      <h2 className="text-md font-medium text-ink">Estimate</h2>
      <dl className="mt-3 grid grid-cols-2 gap-y-2 text-base tabular-nums">
        {est.lines.map(([l, v]) => <React.Fragment key={l}><dt className="text-ink-2">{l}</dt><dd className="text-right text-ink">{money(v)}</dd></React.Fragment>)}
        <dt className="border-t border-rule pt-2 font-medium text-ink">Total</dt><dd className="border-t border-rule pt-2 text-right text-xl font-medium text-ink"><Money value={est.total} tween /></dd>
        {pay ? <><dt className="text-ink-2">Paid now</dt><dd className="text-right text-ink">−{money(pay)}</dd><dt className="font-medium text-ink">Balance after</dt><dd className="text-right font-medium text-ink">{money(Math.max(0, est.total - pay))}</dd></> : null}
      </dl>
      <p className="mt-3 text-sm text-muted">Entertainment is included unless an activity has a fee, which is charged at check-in.</p>
    </aside>
  );
}

/** Fill cabins in order, never past a cabin's beds for guests aged 5 or over. */
function autoAssign(d: Draft): Assignment {
  const out: Assignment = {};
  const used = new Map<number, number>();
  for (const m of d.members) {
    const under5 = paxLine(m, d.tripId).under5;
    const c = d.cabins.find((id) => under5 || (used.get(id) ?? 0) < stateroomType(stateroom(id).stateroomTypeId).numBeds);
    if (c == null) continue;
    out[m] = c;
    if (!under5) used.set(c, (used.get(c) ?? 0) + 1);
  }
  return out;
}
