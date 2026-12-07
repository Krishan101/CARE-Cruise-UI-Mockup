// Group workspace (Phase 8): everything a booking agent does for one group on one trip.
// Tabs: overview, members, cabins and occupancy, packages, entertainment, payments, statement.
import * as React from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { Crown, Plus, Trash2, XCircle } from "lucide-react";
import * as db from "@/mock/data";
import type { PaymentMethod } from "@/mock/types";
import { mutate, nextId, removeWhere, useDb } from "@/mock/store";
import { withUndo } from "@/components/ui/undo";
import { groupStatement, stateroom, stateroomType, tripSummary, ship as shipOf } from "@/lib/derive";
import { date, dateRange, dateTime, money, titleCase } from "@/lib/format";
import { TODAY_ISO } from "@/lib/format";
import { PageHeader } from "@/components/domain/page-header";
import { Stat, StatRow } from "@/components/domain/stat";
import { EmptyState } from "@/components/domain/states";
import { TableFrame } from "@/components/domain/table-tools";
import { RouteLine, routeFromTrip } from "@/components/domain/route-line";
import { Money } from "@/components/domain/money";
import { NotFoundPage } from "@/pages/system/StatusPages";
import { PassengerPicker, paxLine } from "@/components/booking/passenger";
import { CabinPicker, OccupancyBoard, PackageMatrix, PrintButton, ReservationForm, StatementView, pkKey, type Assignment } from "@/components/booking/parts";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, InputAddon, Textarea } from "@/components/ui/input";
import { Radio, RadioGroup } from "@/components/ui/choice";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { Tag } from "@/components/ui/misc";
import { toast } from "@/components/ui/toaster";

export function GroupWorkspacePage() {
  useDb();
  const { groupId } = useParams();
  const [params, setParams] = useSearchParams();
  const g = db.guestGroups.find((x) => x.groupId === Number(groupId));
  const [cancelOpen, setCancelOpen] = React.useState(false);
  if (!g) return <NotFoundPage />;
  const trip = db.trips.find((t) => t.tripId === g.tripId)!;
  const s = tripSummary(trip.tripId);
  const st = groupStatement(g.groupId);
  const members = db.groupMembers.filter((m) => m.groupId === g.groupId);
  const cabins = db.stateroomBookings.filter((b) => b.groupId === g.groupId && b.status === "ACTIVE");
  const tab = params.get("tab") ?? "overview";
  const closed = g.status === "CANCELLED";
  const count = (n: number) => <span className="text-sm text-muted tabular-nums">{n}</span>;

  return (
    <div>
      <PageHeader
        title={g.groupName}
        context={<span className="inline-flex flex-wrap items-center gap-2">{closed ? <Tag tone="danger">Cancelled</Tag> : st.balance > 0 ? <Tag tone="warning">Balance due</Tag> : st.balance < 0 ? <Tag tone="info">Credit due</Tag> : <Tag tone="success">Paid in full</Tag>}<Link to={`/staff/trips/${trip.tripId}`} className="text-sea hover:underline">{trip.tripName}</Link><span>{shipOf(trip.shipId).shipName}, {dateRange(s.startDate, s.endDate)}</span></span>}
        actions={!closed ? <Button variant="danger" onClick={() => setCancelOpen(true)}><XCircle aria-hidden />Cancel group</Button> : undefined}
      />
      {closed ? <p className="mb-6 rounded-md bg-danger-soft px-4 py-3 text-base text-ink">Cancelled on {date(g.cancelledDate)}. Reason: {g.cancelReason?.replace(/\.$/, "")}. Cabins were released. Records stay for the statement.</p> : null}

      <Tabs value={tab} onValueChange={(v) => setParams({ tab: v }, { replace: true })}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="members">Members {count(members.length)}</TabsTrigger>
          <TabsTrigger value="cabins">Cabins and occupancy {count(cabins.length)}</TabsTrigger>
          <TabsTrigger value="packages">Packages</TabsTrigger>
          <TabsTrigger value="entertainment">Entertainment {count(db.entReservations.filter((r) => r.groupId === g.groupId).length)}</TabsTrigger>
          <TabsTrigger value="payments">Payments {count(db.payments.filter((p) => p.groupId === g.groupId).length)}</TabsTrigger>
          <TabsTrigger value="statement">Statement</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><Overview groupId={g.groupId} onTab={(t) => setParams({ tab: t }, { replace: true })} /></TabsContent>
        <TabsContent value="members"><Members groupId={g.groupId} closed={closed} /></TabsContent>
        <TabsContent value="cabins"><Cabins groupId={g.groupId} closed={closed} /></TabsContent>
        <TabsContent value="packages"><Packages groupId={g.groupId} closed={closed} /></TabsContent>
        <TabsContent value="entertainment"><Entertainment groupId={g.groupId} closed={closed} /></TabsContent>
        <TabsContent value="payments"><Payments groupId={g.groupId} closed={closed} /></TabsContent>
        <TabsContent value="statement"><div className="mb-4 flex justify-end"><PrintButton /></div><StatementView groupId={g.groupId} printable /></TabsContent>
      </Tabs>
      <CancelGroupDialog groupId={cancelOpen ? g.groupId : null} onClose={() => setCancelOpen(false)} />
    </div>
  );
}

// ---------- Overview ----------
function Overview({ groupId, onTab }: { groupId: number; onTab: (t: string) => void }) {
  const g = db.guestGroups.find((x) => x.groupId === groupId)!;
  const st = groupStatement(groupId);
  const members = db.groupMembers.filter((m) => m.groupId === groupId);
  const cabins = db.stateroomBookings.filter((b) => b.groupId === groupId && b.status === "ACTIVE");
  const placed = members.filter((m) => db.cabinOccupancy.some((o) => o.passengerId === m.passengerId && cabins.some((c) => c.stateroomId === o.stateroomId && c.tripId === o.tripId))).length;
  const todo = g.status === "CANCELLED" ? [st.balance < 0 && ["payments", `Refund ${money(-st.balance)}`]].filter(Boolean) as [string, string][] : [
    members.length === 0 && ["members", "Add the group's members"],
    cabins.length === 0 && ["cabins", "Book at least one cabin"],
    cabins.length > 0 && placed < members.length && ["cabins", `Put ${members.length - placed} guest${members.length - placed === 1 ? "" : "s"} in a cabin`],
    st.balance > 0 && ["payments", `Collect ${money(st.balance)}`],
    st.balance < 0 && ["payments", `Refund ${money(-st.balance)}`],
  ].filter(Boolean) as [string, string][];
  return (
    <div className="flex flex-col gap-6">
      <StatRow>
        <Stat label="Guests" value={members.length} compare={`${placed} in a cabin`} />
        <Stat label="Cabins" value={cabins.length} compare={cabins.map((c) => stateroom(c.stateroomId).cabinNumber).join(", ") || "None yet"} />
        <Stat label="Charges" value={<Money value={st.charges} />} compare={`${st.nights} night${st.nights === 1 ? "" : "s"}`} />
        <Stat label={st.balance < 0 ? "Credit due" : "Balance due"} value={<Money value={Math.abs(st.balance)} />} compare={`${money(st.paid - st.refunded)} paid`} />
      </StatRow>
      <div className="grid grid-cols-3 gap-6">
        <section className="col-span-2 rounded-md border border-rule bg-surface p-6">
          <h2 className="mb-4 text-md font-medium text-ink">Voyage</h2>
          <RouteLine stops={routeFromTrip(g.tripId)} variant="card" />
        </section>
        <section className="rounded-md border border-rule bg-surface p-6">
          <h2 className="text-md font-medium text-ink">Still to do</h2>
          {todo.length ? (
            <ul className="mt-3 list-none space-y-2 p-0">{todo.map(([t, label]) => <li key={label}><button type="button" onClick={() => onTab(t)} className="text-left text-base text-sea hover:underline">{label}</button></li>)}</ul>
          ) : <p className="mt-2 text-base text-ink-2">{g.status === "CANCELLED" ? "Nothing. The group is cancelled and settled." : "Nothing. Everyone has a cabin and the balance is paid."}</p>}
        </section>
      </div>
    </div>
  );
}

// ---------- Members ----------
function Members({ groupId, closed }: { groupId: number; closed: boolean }) {
  const g = db.guestGroups.find((x) => x.groupId === groupId)!;
  const members = db.groupMembers.filter((m) => m.groupId === groupId);
  const [removing, setRemoving] = React.useState<number | null>(null);
  function add(pid: number) { mutate(() => db.groupMembers.push({ groupId, passengerId: pid, isLead: members.length === 0 })); }
  function makeLead(pid: number) { mutate(() => members.forEach((m) => { m.isLead = m.passengerId === pid; })); }
  function remove(pid: number) {
    mutate(() => {
      removeWhere(db.groupMembers, (m) => m.groupId === groupId && m.passengerId === pid);
      removeWhere(db.cabinOccupancy, (o) => o.tripId === g.tripId && o.passengerId === pid);
      removeWhere(db.passengerPackages, (p) => p.tripId === g.tripId && p.passengerId === pid);
      const resIds = db.entReservations.filter((r) => r.groupId === groupId).map((r) => r.reservationId);
      removeWhere(db.entReservationGuests, (x) => resIds.includes(x.reservationId) && x.passengerId === pid);
      if (!db.groupMembers.some((m) => m.groupId === groupId && m.isLead)) { const first = db.groupMembers.find((m) => m.groupId === groupId); if (first) first.isLead = true; }
    });
    setRemoving(null);
  }
  const rm = removing ? paxLine(removing) : undefined;
  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2">
        {members.length === 0 ? <EmptyState title="No members yet" body="Search the passenger directory to add the first member. The first one becomes the group lead." /> : (
          <TableFrame footer="The lead receives the statement and the portal login invitation.">
            <Table>
              <THead><tr><Th>Guest</Th><Th align="right">Age at sailing</Th><Th>Contact</Th><Th>Lead</Th>{!closed ? <Th className="w-28"><span className="sr-only">Remove</span></Th> : null}</tr></THead>
              <TBody>
                {members.map((m) => {
                  const p = db.passengers.find((x) => x.passengerId === m.passengerId)!; const l = paxLine(m.passengerId, g.tripId);
                  return (
                    <Tr key={m.passengerId}>
                      <Td className="font-medium">{l.name}</Td>
                      <Td align="right">{l.age}{l.under5 ? <span className="ml-1 text-sm text-sea">no bed</span> : null}</Td>
                      <Td className="text-sm text-ink-2">{p.email}<br />{p.phone}</Td>
                      <Td>{m.isLead ? <span className="inline-flex h-8 items-center gap-1.5 px-3 text-sm font-medium text-ink"><Crown className="size-4 text-brass-ink" aria-hidden />Lead</span> : !closed ? <Button size="sm" variant="ghost" onClick={() => makeLead(m.passengerId)}>Make lead</Button> : null}</Td>
                      {!closed ? <Td align="right"><Button size="sm" variant="ghost" onClick={() => setRemoving(m.passengerId)}>Remove</Button></Td> : null}
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </TableFrame>
        )}
      </div>
      {!closed ? (
        <aside className="self-start rounded-md border border-rule bg-surface p-5">
          <h3 className="mb-3 text-md font-medium text-ink">Add a member</h3>
          <PassengerPicker tripId={g.tripId} exclude={members.map((m) => m.passengerId)} onPick={add} label="Search the directory" />
        </aside>
      ) : null}
      <Dialog open={removing !== null} onOpenChange={(o) => !o && setRemoving(null)}>
        <DialogContent>
          <DialogTitle>Remove {rm?.name} from {g.groupName}?</DialogTitle>
          <DialogDescription>They leave their cabin, and their packages and reservations on this trip are removed. Their passenger record stays.</DialogDescription>
          <DialogFooter><DialogClose asChild><Button variant="ghost">Keep</Button></DialogClose><Button variant="danger-solid" onClick={() => removing && remove(removing)}>Remove member</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Cabins and occupancy ----------
function Cabins({ groupId, closed }: { groupId: number; closed: boolean }) {
  const g = db.guestGroups.find((x) => x.groupId === groupId)!;
  const tripId = g.tripId;
  const bookings = db.stateroomBookings.filter((b) => b.groupId === groupId && b.status === "ACTIVE");
  const cabinIds = bookings.map((b) => b.stateroomId);
  const members = db.groupMembers.filter((m) => m.groupId === groupId).map((m) => m.passengerId);
  const [picking, setPicking] = React.useState(false);
  const [picked, setPicked] = React.useState<number[]>([]);
  const assignment: Assignment = Object.fromEntries(members.map((pid) => [pid, db.cabinOccupancy.find((o) => o.tripId === tripId && o.passengerId === pid && cabinIds.includes(o.stateroomId))?.stateroomId]));
  const nights = tripSummary(tripId).nights;
  function setAssignment(a: Assignment) {
    mutate(() => {
      removeWhere(db.cabinOccupancy, (o) => o.tripId === tripId && members.includes(o.passengerId));
      for (const [pid, sid] of Object.entries(a)) if (sid != null) db.cabinOccupancy.push({ tripId, stateroomId: sid, passengerId: Number(pid) });
    });
  }
  function book() {
    mutate(() => { for (const sid of picked) db.stateroomBookings.push({ tripId, stateroomId: sid, groupId, bookingDate: TODAY_ISO, status: "ACTIVE" }); });
    toast.success(`${picked.length} cabin${picked.length === 1 ? "" : "s"} booked`);
    setPicked([]); setPicking(false);
  }
  function release(sid: number) {
    withUndo(`Cabin ${stateroom(sid).cabinNumber} released`, () => {
      removeWhere(db.cabinOccupancy, (o) => o.tripId === tripId && o.stateroomId === sid);
      removeWhere(db.stateroomBookings, (b) => b.tripId === tripId && b.stateroomId === sid && b.groupId === groupId);
    }, "It is back on sale. Guests in it are now without a cabin.");
  }
  return (
    <div className="flex flex-col gap-6">
      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-md font-medium text-ink">Booked cabins</h2>{!closed ? <Button variant="secondary" onClick={() => setPicking(true)}><Plus aria-hidden />Book cabins</Button> : null}</div>
        {bookings.length === 0 ? <EmptyState title="No cabins booked" body="Book cabins from this trip's priced cabins, then put each guest in one." action={!closed ? <Button size="sm" variant="primary" onClick={() => setPicking(true)}>Book cabins</Button> : undefined} /> : (
          <TableFrame>
            <Table>
              <THead><tr><Th>Cabin</Th><Th>Type</Th><Th>Location</Th><Th align="right">Beds</Th><Th align="right">Per night</Th><Th align="right">Surcharge</Th><Th>Booked</Th>{!closed ? <Th className="w-28"><span className="sr-only">Release</span></Th> : null}</tr></THead>
              <TBody>
                {bookings.map((b) => {
                  const r = stateroom(b.stateroomId); const t = stateroomType(r.stateroomTypeId); const p = db.tripStaterooms.find((x) => x.tripId === tripId && x.stateroomId === b.stateroomId);
                  return (
                    <Tr key={b.stateroomId}>
                      <Td className="font-mono font-medium">{r.cabinNumber}</Td><Td>{t.typeName}</Td><Td>{titleCase(r.location)}, deck {r.deckNumber}</Td>
                      <Td align="right">{t.numBeds}</Td><Td align="right">{p ? money(p.pricePerNightUsd) : ""}</Td><Td align="right">{p?.extraPricePerPaxNight ? money(p.extraPricePerPaxNight) : <span className="text-muted">None</span>}</Td>
                      <Td>{date(b.bookingDate)}</Td>
                      {!closed ? <Td align="right"><Button size="sm" variant="ghost" onClick={() => release(b.stateroomId)}>Release</Button></Td> : null}
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </TableFrame>
        )}
      </section>
      {bookings.length > 0 && members.length > 0 ? (
        <section>
          <h2 className="mb-3 text-md font-medium text-ink">Who sleeps where</h2>
          {closed ? <p className="text-base text-ink-2">Read only for a cancelled group.</p> : <OccupancyBoard tripId={tripId} cabins={cabinIds} members={members} assignment={assignment} onChange={setAssignment} />}
        </section>
      ) : null}
      <Sheet open={picking} onOpenChange={(o) => { setPicking(o); if (!o) setPicked([]); }}>
        <SheetContent size="detail" className="max-w-6xl">
          <SheetHeader><SheetTitle>Book cabins for {g.groupName}</SheetTitle><SheetDescription>Only cabins priced for this trip can be booked. {nights} nights.</SheetDescription></SheetHeader>
          <SheetBody><CabinPicker tripId={tripId} value={picked} onChange={setPicked} groupId={groupId} /></SheetBody>
          <SheetFooter><SheetClose asChild><Button variant="ghost">Cancel</Button></SheetClose><Button variant="primary" disabled={!picked.length} onClick={book}>Book {picked.length || ""} cabin{picked.length === 1 ? "" : "s"}</Button></SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

// ---------- Packages ----------
function Packages({ groupId, closed }: { groupId: number; closed: boolean }) {
  const g = db.guestGroups.find((x) => x.groupId === groupId)!;
  const members = db.groupMembers.filter((m) => m.groupId === groupId).map((m) => m.passengerId);
  const value = new Set(db.passengerPackages.filter((p) => p.tripId === g.tripId && members.includes(p.passengerId)).map((p) => pkKey(p.passengerId, p.packageId)));
  function onChange(next: Set<string>) {
    if (closed) return;
    mutate(() => {
      removeWhere(db.passengerPackages, (p) => p.tripId === g.tripId && members.includes(p.passengerId) && !next.has(pkKey(p.passengerId, p.packageId)));
      for (const k of next) if (!value.has(k)) { const [pid, pkg] = k.split(":").map(Number); db.passengerPackages.push({ passengerId: pid, tripId: g.tripId, packageId: pkg, purchaseDate: TODAY_ISO }); }
    });
  }
  if (!members.length) return <EmptyState title="No members yet" body="Add members first, then sell them packages." />;
  return <PackageMatrix tripId={g.tripId} members={members} value={value} onChange={onChange} readOnly={closed} />;
}

// ---------- Entertainment ----------
function Entertainment({ groupId, closed }: { groupId: number; closed: boolean }) {
  const g = db.guestGroups.find((x) => x.groupId === groupId)!;
  const members = db.groupMembers.filter((m) => m.groupId === groupId).map((m) => m.passengerId);
  const res = db.entReservations.filter((r) => r.groupId === groupId);
  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2">
        {res.length === 0 ? <EmptyState title="No reservations yet" body="Reserve an activity for the group. Leave out anyone who is not going." /> : (
          <TableFrame footer="Entertainment is included unless the activity has a fee, which is charged at check-in.">
            <Table>
              <THead><tr><Th>Activity</Th><Th>When</Th><Th>Going</Th><Th align="right">Fee each</Th><Th>Checked in</Th>{!closed ? <Th className="w-24"><span className="sr-only">Remove</span></Th> : null}</tr></THead>
              <TBody>
                {res.map((r) => {
                  const e = db.entertainment.find((x) => x.entertainmentId === r.entertainmentId)!;
                  const guests = db.entReservationGuests.filter((x) => x.reservationId === r.reservationId);
                  return (
                    <Tr key={r.reservationId}>
                      <Td className="font-medium">{e.entertainmentName}</Td>
                      <Td>{r.reservationDatetime ? dateTime(r.reservationDatetime) : <span className="text-muted">Not scheduled</span>}</Td>
                      <Td className="text-sm">{guests.map((x) => paxLine(x.passengerId).name).join(", ")}</Td>
                      <Td align="right">{e.feeUsd ? money(e.feeUsd) : <span className="text-muted">Included</span>}</Td>
                      <Td>{guests.filter((x) => x.checkedInAt).length} of {guests.length}</Td>
                      {!closed ? <Td align="right"><Button size="sm" variant="ghost" aria-label={`Remove ${e.entertainmentName} reservation`} onClick={() => withUndo(`${e.entertainmentName} reservation removed`, () => { removeWhere(db.entReservationGuests, (x) => x.reservationId === r.reservationId); removeWhere(db.entReservations, (x) => x.reservationId === r.reservationId); })}><Trash2 aria-hidden /></Button></Td> : null}
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </TableFrame>
        )}
      </div>
      {!closed && members.length ? (
        <aside className="self-start rounded-md border border-rule bg-surface p-5">
          <h3 className="mb-3 text-md font-medium text-ink">Reserve an activity</h3>
          <ReservationForm tripId={g.tripId} members={members} onSubmit={(d) => mutate(() => {
            const reservationId = nextId(db.entReservations, "reservationId");
            db.entReservations.push({ reservationId, groupId, entertainmentId: d.entertainmentId, reservationDatetime: d.datetime });
            for (const pid of d.passengerIds) db.entReservationGuests.push({ reservationId, passengerId: pid });
          })} />
        </aside>
      ) : null}
    </div>
  );
}

// ---------- Payments ----------
const METHODS: PaymentMethod[] = ["CREDIT", "DEBIT", "CASH", "WALLET"];
function Payments({ groupId, closed }: { groupId: number; closed: boolean }) {
  const st = groupStatement(groupId);
  const pays = db.payments.filter((p) => p.groupId === groupId).sort((a, b) => a.paymentDate.localeCompare(b.paymentDate));
  const [amount, setAmount] = React.useState(""); const [method, setMethod] = React.useState<PaymentMethod>("CREDIT");
  const [when, setWhen] = React.useState(TODAY_ISO); const [kind, setKind] = React.useState<"PAYMENT" | "REFUND">(st.balance < 0 ? "REFUND" : "PAYMENT"); const [tried, setTried] = React.useState(false);
  React.useEffect(() => { if (!amount && st.balance !== 0) setAmount(Math.abs(st.balance).toFixed(2)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const amtErr = !/^\d+(\.\d{1,2})?$/.test(amount.trim()) || Number(amount) <= 0 ? "Enter an amount above 0."
    : kind === "REFUND" && Number(amount) > st.paid - st.refunded ? `Refunds cannot exceed ${money(st.paid - st.refunded)} paid.`
    : kind === "PAYMENT" && Number(amount) > Math.max(0, st.balance) ? (st.balance > 0 ? `Payments cannot exceed the ${money(st.balance)} balance.` : "Nothing is owed. Record a refund instead.") : undefined;
  function record() {
    setTried(true); if (amtErr) return;
    mutate(() => db.payments.push({ paymentId: nextId(db.payments, "paymentId"), groupId, paymentDate: when, amountUsd: Math.round(Number(amount) * 100) / 100, paymentMethod: method, paymentType: kind }));
    setAmount(""); setTried(false);
  }
  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 flex flex-col gap-4">
        <StatRow>
          <Stat label="Charges" value={<Money value={st.charges} tween />} />
          <Stat label="Paid" value={<Money value={st.paid - st.refunded} tween />} compare={st.refunded ? `${money(st.refunded)} refunded` : undefined} />
          <Stat label={st.balance < 0 ? "Credit due" : "Balance due"} value={<Money value={Math.abs(st.balance)} tween />} />
        </StatRow>
        {pays.length === 0 ? <EmptyState title="No payments yet" body="Record the deposit or full payment. A group can pay in several parts." /> : (
          <TableFrame>
            <Table>
              <THead><tr><Th>Date</Th><Th>Type</Th><Th>Method</Th><Th align="right">Amount</Th><Th>Reference</Th></tr></THead>
              <TBody>{pays.map((p) => (
                <Tr key={p.paymentId}>
                  <Td>{date(p.paymentDate)}</Td>
                  <Td>{p.paymentType === "REFUND" ? <Tag tone="info">Refund</Tag> : <Tag tone="success">Payment</Tag>}</Td>
                  <Td>{titleCase(p.paymentMethod)}</Td>
                  <Td align="right" className="font-medium">{p.paymentType === "REFUND" ? `−${money(p.amountUsd)}` : money(p.amountUsd)}</Td>
                  <Td className="font-mono text-sm text-muted">PAY-{String(p.paymentId).padStart(5, "0")}</Td>
                </Tr>
              ))}</TBody>
            </Table>
          </TableFrame>
        )}
      </div>
      {!closed || st.balance < 0 ? (
        <aside className="self-start rounded-md border border-rule bg-surface p-5">
          <h3 className="mb-3 text-md font-medium text-ink">Record a {kind === "REFUND" ? "refund" : "payment"}</h3>
          <form noValidate onSubmit={(e) => { e.preventDefault(); record(); }} className="flex flex-col gap-2">
            <RadioGroup value={kind} onValueChange={(v) => setKind(v as "PAYMENT" | "REFUND")} className="mb-2 grid-cols-2" aria-label="Type">
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-base"><Radio value="PAYMENT" />Payment</label>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-base"><Radio value="REFUND" />Refund</label>
            </RadioGroup>
            <Field id="pay-amt" label="Amount" error={tried ? amtErr : undefined}><InputAddon before="$" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
            <div className="-mt-1 flex flex-wrap gap-2">{st.balance > 0 && kind === "PAYMENT" ? <><Button size="sm" variant="secondary" onClick={() => setAmount(st.balance.toFixed(2))}>Full balance</Button><Button size="sm" variant="secondary" onClick={() => setAmount((Math.round(st.balance * 50) / 100).toFixed(2))}>Half</Button></> : null}</div>
            <fieldset className="mt-1">
              <legend className="mb-1.5 text-sm font-medium text-ink">Method</legend>
              <RadioGroup value={method} onValueChange={(v) => setMethod(v as PaymentMethod)} className="grid-cols-2" aria-label="Method">
                {METHODS.map((m) => <label key={m} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-base"><Radio value={m} />{titleCase(m)}</label>)}
              </RadioGroup>
            </fieldset>
            <Field id="pay-date" label="Date"><Input type="date" value={when} max={TODAY_ISO} onChange={(e) => setWhen(e.target.value)} className="tabular-nums" /></Field>
            <Button type="submit" variant="primary">Record {kind === "REFUND" ? "refund" : "payment"}</Button>
          </form>
        </aside>
      ) : null}
    </div>
  );
}

// ---------- Cancel group ----------
function CancelGroupDialog({ groupId, onClose }: { groupId: number | null; onClose: () => void }) {
  const g = db.guestGroups.find((x) => x.groupId === groupId);
  const [reason, setReason] = React.useState(""); const [tried, setTried] = React.useState(false);
  React.useEffect(() => { setReason(""); setTried(false); }, [groupId]);
  if (!g) return null;
  const st = groupStatement(g.groupId);
  const cabins = db.stateroomBookings.filter((b) => b.groupId === g.groupId && b.status === "ACTIVE");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Cancel {g.groupName}?</DialogTitle>
        <DialogDescription>
          {cabins.length ? `Cabins ${cabins.map((c) => stateroom(c.stateroomId).cabinNumber).join(", ")} go back on sale. ` : ""}{st.paid - st.refunded > 0 ? `${money(st.paid - st.refunded)} paid so far will show as a refund due on the statement.` : "Nothing has been paid yet."}
        </DialogDescription>
        <div className="mt-4"><Field id="cg-reason" label="Reason" error={tried && !reason.trim() ? "Enter a reason. It shows on the statement." : undefined}><Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example, travel dates changed" /></Field></div>
        <DialogFooter>
          <DialogClose asChild><Button variant="ghost">Keep group</Button></DialogClose>
          <Button variant="danger-solid" onClick={() => {
            setTried(true); if (!reason.trim()) return;
            mutate(() => {
              g.status = "CANCELLED"; g.cancelledDate = TODAY_ISO; g.cancelReason = reason.trim();
              for (const b of db.stateroomBookings.filter((b) => b.groupId === g.groupId)) b.status = "CANCELLED";
              removeWhere(db.cabinOccupancy, (o) => cabins.some((c) => c.tripId === o.tripId && c.stateroomId === o.stateroomId));
            });
            onClose();
          }}>Cancel group</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
