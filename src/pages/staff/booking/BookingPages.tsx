// Booking desk screens (Phase 8): dashboard, passengers, groups list, entertainment check-in.
import * as React from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowRight, CalendarPlus, Check, Plus, RotateCcw } from "lucide-react";
import * as db from "@/mock/data";
import type { Passenger } from "@/mock/types";
import { mutate, useDb } from "@/mock/store";
import { ageOn, groupStatement, stateroom, tripSummary, ship as shipOf } from "@/lib/derive";
import { date, dateRange, dateTime, money, TODAY_ISO } from "@/lib/format";
import { PageHeader } from "@/components/domain/page-header";
import { Stat, StatRow } from "@/components/domain/stat";
import { EmptyState } from "@/components/domain/states";
import { SearchBox, TableFrame, Toolbar, useSort, RowAction } from "@/components/domain/table-tools";
import { Money } from "@/components/domain/money";
import { PassengerDrawer, findByContact, paxLine } from "@/components/booking/passenger";
import { Button } from "@/components/ui/button";
import { InputAddon } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SortTh, Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { Tag } from "@/components/ui/misc";
import { Switch } from "@/components/ui/choice";
import { cn } from "@/lib/cn";

const daysUntil = (iso?: string) => (iso ? Math.round((Date.parse(iso.slice(0, 10)) - Date.parse(TODAY_ISO)) / 86_400_000) : Infinity);

// ================= Dashboard =================
export function BookingDashboard() {
  useDb();
  const upcoming = db.trips.filter((t) => t.status === "ON_SALE").map((t) => ({ t, s: tripSummary(t.tripId) })).sort((a, b) => (a.s.startDate ?? "").localeCompare(b.s.startDate ?? ""));
  const next = upcoming[0];
  const groups = db.guestGroups.filter((g) => g.status === "ACTIVE");
  const balances = groups.map((g) => ({ g, st: groupStatement(g.groupId) })).filter((x) => x.st.balance > 0).sort((a, b) => b.st.balance - a.st.balance);
  const guests = db.groupMembers.filter((m) => groups.some((g) => g.groupId === m.groupId)).length;
  const pendingCheckins = db.entReservationGuests.filter((x) => !x.checkedInAt && groups.some((g) => db.entReservations.find((r) => r.reservationId === x.reservationId)?.groupId === g.groupId)).length;
  const recent = [...db.stateroomBookings].filter((b) => b.status === "ACTIVE").sort((a, b) => b.bookingDate.localeCompare(a.bookingDate)).slice(0, 6);
  return (
    <div>
      <PageHeader title="Booking desk" context={`Departures, balances and check-ins across every voyage on sale. Today is ${date(TODAY_ISO)}.`} actions={<Button asChild variant="primary"><Link to="/staff/bookings/new"><CalendarPlus aria-hidden />New booking</Link></Button>} />
      <StatRow>
        <Stat label="Next departure" value={next ? `${daysUntil(next.s.startDate)} days` : "None"} compare={next ? `${next.t.tripName}, ${date(next.s.startDate)}` : undefined} />
        <Stat label="Guests booked" value={guests} compare={`In ${groups.length} active groups`} />
        <Stat label="Outstanding" value={<Money value={balances.reduce((a, x) => a + x.st.balance, 0)} />} compare={`${balances.length} groups with a balance`} />
        <Stat label="Entertainment check-ins to do" value={pendingCheckins} compare="Guests on reservations" />
      </StatRow>
      <div className="mt-8 grid grid-cols-3 items-start gap-6">
        <section className="col-span-2 rounded-md border border-rule bg-surface p-6" aria-labelledby="occ-h">
          <div className="flex items-baseline justify-between"><h2 id="occ-h" className="text-md font-medium text-ink">Cabins booked by voyage</h2><span className="text-sm text-muted">Booked of offered cabins</span></div>
          <ul className="mt-5 list-none space-y-5 p-0">
            {upcoming.map(({ t, s }, i) => {
              const offered = db.tripStaterooms.filter((p) => p.tripId === t.tripId).length;
              const booked = db.stateroomBookings.filter((b) => b.tripId === t.tripId && b.status === "ACTIVE").length;
              const pct = offered ? booked / offered : 0;
              return (
                <li key={t.tripId}>
                  <div className="flex items-baseline justify-between gap-4 text-base">
                    <Link to={`/staff/groups?trip=${t.tripId}`} className="font-medium text-ink hover:underline">{t.tripName}</Link>
                    <span className="text-ink-2 tabular-nums">{booked} of {offered}, {(pct * 100).toFixed(1)}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper-3" role="meter" aria-valuemin={0} aria-valuemax={offered} aria-valuenow={booked} aria-label={`${t.tripName} occupancy`}>
                    <div className={cn("h-full rounded-full", i === 0 ? "bg-sea" : "bg-ink-2")} style={{ width: `${Math.max(pct * 100, booked ? 1.5 : 0)}%` }} />
                  </div>
                  <p className="mt-1 text-sm text-muted">{shipOf(t.shipId).shipName}, departs {dateRange(s.startDate, s.endDate)}, in {daysUntil(s.startDate)} days</p>
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="bal-h">
          <div className="mb-3 flex items-baseline justify-between"><h2 id="bal-h" className="text-md font-medium text-ink">Balances to collect</h2><Link to="/staff/groups?balance=due" className="text-sm text-sea hover:underline">All</Link></div>
          {balances.length === 0 ? <EmptyState title="Every group is paid up" body="Nothing to collect right now." /> : (
            <ul className="list-none divide-y divide-rule rounded-md border border-rule bg-surface p-0">
              {balances.slice(0, 6).map(({ g, st }) => (
                <li key={g.groupId}><Link to={`/staff/groups/${g.groupId}?tab=payments`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-paper-2">
                  <span><span className="block text-base font-medium text-ink">{g.groupName}</span><span className="block text-sm text-muted">{db.trips.find((t) => t.tripId === g.tripId)?.tripName}</span></span>
                  <span className="text-base font-medium text-ink tabular-nums">{money(st.balance)}</span>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <section className="mt-8" aria-labelledby="rec-h">
        <h2 id="rec-h" className="mb-3 text-md font-medium text-ink">Recent cabin bookings</h2>
        {recent.length === 0 ? <EmptyState title="No cabin bookings yet" body="Bookings made with New booking appear here." /> : <TableFrame>
          <Table>
            <THead><tr><Th>Booked</Th><Th>Group</Th><Th>Voyage</Th><Th>Cabin</Th><Th><span className="sr-only">Actions</span></Th></tr></THead>
            <TBody>{recent.map((b) => { const g = db.guestGroups.find((x) => x.groupId === b.groupId)!; return (
              <Tr key={`${b.tripId}-${b.stateroomId}`}>
                <Td>{date(b.bookingDate)}</Td><Td><RowAction to={`/staff/groups/${g.groupId}`}>{g.groupName}</RowAction></Td><Td>{db.trips.find((t) => t.tripId === b.tripId)?.tripName}</Td><Td className="font-mono">{stateroom(b.stateroomId).cabinNumber}</Td>
                <Td align="right"><Button asChild size="sm" variant="ghost"><Link to={`/staff/groups/${g.groupId}`}>Open<ArrowRight aria-hidden /></Link></Button></Td>
              </Tr>
            ); })}</TBody>
          </Table>
        </TableFrame>}
      </section>
    </div>
  );
}

// ================= Passengers =================
export function PassengersPage() {
  useDb();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const [editing, setEditing] = React.useState<Passenger | "new" | null>(null);
  const sort = useSort<"name" | "age">("name");
  const list = q.trim().length >= 2 ? findByContact(q) : db.passengers;
  const rows = sort.sort(list, (p, k) => (k === "name" ? `${p.lastName} ${p.firstName}` : ageOn(p.dateOfBirth)));
  return (
    <div>
      <PageHeader title="Passengers" context="The master directory. One record per person, matched by email or phone." actions={<Button variant="primary" onClick={() => setEditing("new")}><Plus aria-hidden />New passenger</Button>} />
      <Toolbar><SearchBox value={q} onChange={(v) => setParams(v ? { q: v } : {}, { replace: true })} placeholder="Email, phone or name" className="w-96" /></Toolbar>
      {rows.length === 0 ? (
        <EmptyState title={`No passengers match “${q}”`} body="Check the email or phone, or create a new passenger. Email and phone must be unique, so returning guests are never duplicated." action={<Button size="sm" variant="primary" onClick={() => setEditing("new")}>Create passenger</Button>} />
      ) : (
        <TableFrame footer={`${rows.length} of ${db.passengers.length} passengers`}>
          <Table>
            <THead><tr><SortTh dir={sort.dirFor("name")} onSort={() => sort.toggle("name")}>Name</SortTh><Th>Email</Th><Th>Phone</Th><SortTh align="right" dir={sort.dirFor("age")} onSort={() => sort.toggle("age")}>Age</SortTh><Th>Nationality</Th><Th>Groups</Th><Th>Portal</Th></tr></THead>
            <TBody>
              {rows.map((p) => {
                const gs = db.groupMembers.filter((m) => m.passengerId === p.passengerId).map((m) => db.guestGroups.find((g) => g.groupId === m.groupId)!);
                const acct = db.passengerAccounts.some((a) => a.passengerId === p.passengerId);
                return (
                  <Tr key={p.passengerId} className="cursor-pointer" onClick={() => setEditing(p)}>
                    <Td><RowAction onClick={() => setEditing(p)}>{p.firstName} {p.lastName}</RowAction></Td>
                    <Td className="text-sm">{p.email}</Td><Td className="text-sm whitespace-nowrap tabular-nums">{p.phone}</Td>
                    <Td align="right">{ageOn(p.dateOfBirth)}</Td><Td>{p.nationality}</Td>
                    <Td className="text-sm" onClick={(e) => e.stopPropagation()}>{gs.length ? gs.map((g, i) => <React.Fragment key={g.groupId}>{i ? ", " : ""}<Link to={`/staff/groups/${g.groupId}`} className="text-sea hover:underline">{g.groupName}</Link></React.Fragment>) : <span className="text-muted">None</span>}</Td>
                    <Td>{acct ? <Tag tone="success">Has login</Tag> : <Tag>No login</Tag>}</Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        </TableFrame>
      )}
      <PassengerDrawer target={editing} onClose={() => setEditing(null)} prefill={q.includes("@") ? { email: q } : /\d{7}/.test(q.replace(/\D/g, "")) ? { phone: q } : {}} onUseExisting={(id) => setEditing(db.passengers.find((p) => p.passengerId === id) ?? null)} />
    </div>
  );
}

// ================= Groups =================
export function GroupsPage() {
  useDb();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "", tripF = params.get("trip") ?? "ALL", statusF = params.get("status") ?? "ACTIVE", balF = params.get("balance") ?? "all";
  const set = (k: string, v: string, def: string) => { const n = new URLSearchParams(params); if (v && v !== def) n.set(k, v); else n.delete(k); setParams(n, { replace: true }); };
  const sort = useSort<"name" | "balance" | "trip">("trip");
  const rows = sort.sort(db.guestGroups.map((g) => ({ g, st: groupStatement(g.groupId), lead: db.groupMembers.find((m) => m.groupId === g.groupId && m.isLead) }))
    .filter(({ g, st }) => (tripF === "ALL" || g.tripId === Number(tripF)) && (statusF === "ALL" || g.status === statusF) && (balF === "all" || st.balance > 0) &&
      (!q || `${g.groupName} ${db.groupMembers.filter((m) => m.groupId === g.groupId).map((m) => paxLine(m.passengerId).name).join(" ")}`.toLowerCase().includes(q.toLowerCase()))),
  (r, k) => (k === "name" ? r.g.groupName : k === "balance" ? r.st.balance : tripSummary(r.g.tripId).startDate ?? ""));
  return (
    <div>
      <PageHeader title="Groups" context="Booking parties. Each group belongs to one trip." actions={<Button asChild variant="primary"><Link to="/staff/bookings/new"><CalendarPlus aria-hidden />New booking</Link></Button>} />
      <Toolbar>
        <SearchBox value={q} onChange={(v) => set("q", v, "")} placeholder="Group or guest name" />
        <Select value={tripF} onValueChange={(v) => set("trip", v, "ALL")}>
          <SelectTrigger className="w-56" aria-label="Trip"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="ALL">All trips</SelectItem>{db.trips.map((t) => <SelectItem key={t.tripId} value={String(t.tripId)}>{t.tripName}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={statusF} onValueChange={(v) => set("status", v, "ACTIVE")}>
          <SelectTrigger className="w-40" aria-label="Status"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="ACTIVE">Active</SelectItem><SelectItem value="CANCELLED">Cancelled</SelectItem><SelectItem value="ALL">All</SelectItem></SelectContent>
        </Select>
        <label className="flex items-center gap-2 text-base text-ink-2"><Switch checked={balF === "due"} onCheckedChange={(v) => set("balance", v ? "due" : "all", "all")} />Balance due only</label>
      </Toolbar>
      {rows.length === 0 ? <EmptyState title="No groups match" body="Change the filters, or start a new booking." action={<Button asChild size="sm" variant="primary"><Link to="/staff/bookings/new">New booking</Link></Button>} /> : (
        <TableFrame footer={`${rows.length} groups`}>
          <Table>
            <THead><tr><SortTh dir={sort.dirFor("name")} onSort={() => sort.toggle("name")}>Group</SortTh><SortTh dir={sort.dirFor("trip")} onSort={() => sort.toggle("trip")}>Voyage</SortTh><Th>Lead</Th><Th align="right">Guests</Th><Th align="right">Cabins</Th><SortTh align="right" dir={sort.dirFor("balance")} onSort={() => sort.toggle("balance")}>Balance</SortTh><Th>Status</Th></tr></THead>
            <TBody>
              {rows.map(({ g, st, lead }) => (
                <Tr key={g.groupId} muted={g.status === "CANCELLED"} className="cursor-pointer" onClick={() => nav(`/staff/groups/${g.groupId}`)}>
                  <Td><RowAction to={`/staff/groups/${g.groupId}`}>{g.groupName}</RowAction></Td>
                  <Td>{db.trips.find((t) => t.tripId === g.tripId)?.tripName}<span className="block text-sm text-muted">{date(tripSummary(g.tripId).startDate)}</span></Td>
                  <Td>{lead ? paxLine(lead.passengerId).name : <span className="text-muted">None</span>}</Td>
                  <Td align="right">{db.groupMembers.filter((m) => m.groupId === g.groupId).length}</Td>
                  <Td align="right">{db.stateroomBookings.filter((b) => b.groupId === g.groupId && b.status === "ACTIVE").length}</Td>
                  <Td align="right" className="font-medium">{st.balance < 0 ? `${money(-st.balance)} credit` : money(st.balance)}</Td>
                  <Td className="keep">{g.status === "CANCELLED" ? <Tag tone="danger">Cancelled</Tag> : st.balance > 0 ? <Tag tone="warning">Balance due</Tag> : st.balance < 0 ? <Tag tone="info">Credit due</Tag> : <Tag tone="success">Paid</Tag>}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </TableFrame>
      )}
    </div>
  );
}

// ================= Check-in =================
export function CheckInPage() {
  useDb();
  const [params, setParams] = useSearchParams();
  const trips = db.trips.filter((t) => t.status === "ON_SALE");
  const tripId = Number(params.get("trip") ?? trips[0]?.tripId);
  const pendingOnly = params.get("pending") === "1";
  const res = db.entReservations.filter((r) => { const g = db.guestGroups.find((x) => x.groupId === r.groupId)!; return g.tripId === tripId && g.status === "ACTIVE"; })
    .sort((a, b) => (a.reservationDatetime ?? "9").localeCompare(b.reservationDatetime ?? "9"));
  return (
    <div>
      <PageHeader title="Entertainment check-in" context="Mark guests as checked in. A fee, if the activity has one, is charged now; you can change it for this guest." />
      <Toolbar>
        <Select value={String(tripId)} onValueChange={(v) => setParams({ trip: v }, { replace: true })}>
          <SelectTrigger className="w-72" aria-label="Voyage"><SelectValue /></SelectTrigger>
          <SelectContent>{trips.map((t) => <SelectItem key={t.tripId} value={String(t.tripId)}>{t.tripName}, {date(tripSummary(t.tripId).startDate)}</SelectItem>)}</SelectContent>
        </Select>
        <label className="flex items-center gap-2 text-base text-ink-2"><Switch checked={pendingOnly} onCheckedChange={(v) => { const n = new URLSearchParams(params); v ? n.set("pending", "1") : n.delete("pending"); setParams(n, { replace: true }); }} />Not checked in only</label>
      </Toolbar>
      {res.length === 0 ? <EmptyState title="No reservations on this voyage" body="Reservations made in a group’s Entertainment tab show up here for check-in." />
        : pendingOnly && !res.some((r) => db.entReservationGuests.some((x) => x.reservationId === r.reservationId && !x.checkedInAt)) ? <EmptyState title="Everyone is checked in" body="Turn off the filter to see completed check-ins." /> : (
        <div className="flex flex-col gap-4">
          {res.map((r) => {
            const e = db.entertainment.find((x) => x.entertainmentId === r.entertainmentId)!;
            const g = db.guestGroups.find((x) => x.groupId === r.groupId)!;
            const guests = db.entReservationGuests.filter((x) => x.reservationId === r.reservationId && (!pendingOnly || !x.checkedInAt));
            if (!guests.length) return null;
            return (
              <section key={r.reservationId} className="rounded-md border border-rule bg-surface">
                <header className="flex items-baseline justify-between border-b border-rule px-5 py-3">
                  <p className="text-md font-medium text-ink">{e.entertainmentName}<span className="ml-3 text-base font-normal text-ink-2">{r.reservationDatetime ? dateTime(r.reservationDatetime) : "Not scheduled"}</span></p>
                  <Link to={`/staff/groups/${g.groupId}?tab=entertainment`} className="text-sm text-sea hover:underline">{g.groupName}</Link>
                </header>
                <ul className="list-none divide-y divide-rule p-0">
                  {guests.map((x) => <CheckInRow key={x.passengerId} reservationId={r.reservationId} passengerId={x.passengerId} catalogFee={e.feeUsd} at={r.reservationDatetime} />)}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** In the mockup a guest checks in at the activity’s scheduled time; the real app stamps the server time. */
function CheckInRow({ reservationId, passengerId, catalogFee, at }: { reservationId: number; passengerId: number; catalogFee: number; at?: string }) {
  const row = db.entReservationGuests.find((x) => x.reservationId === reservationId && x.passengerId === passengerId)!;
  const [fee, setFee] = React.useState(catalogFee.toFixed(2));
  const l = paxLine(passengerId);
  const bad = !/^\d+(\.\d{1,2})?$/.test(fee.trim());
  const override = !bad && Number(fee) !== catalogFee;
  return (
    <li className="flex items-center gap-6 px-5 py-3">
      <span className="w-72 shrink-0 truncate text-base text-ink">{l.name}</span>
      {row.checkedInAt ? (
        <>
          <span className="text-sm text-ink-2 tabular-nums">Checked in {dateTime(row.checkedInAt)}{row.feeAppliedUsd ? `, ${money(row.feeAppliedUsd)} charged` : ", no fee"}</span>
          <Button size="sm" variant="ghost" onClick={() => mutate(() => { row.checkedInAt = undefined; row.feeAppliedUsd = undefined; })}><RotateCcw aria-hidden />Undo</Button>
        </>
      ) : (
        <>
          <div className="w-36"><InputAddon before="$" inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} aria-label={`Fee for ${l.name}`} aria-invalid={bad || undefined} /></div>
          <span className="w-40 text-xs text-muted">{bad ? <span className="text-danger">Enter an amount</span> : override ? `Catalog fee ${money(catalogFee)}` : catalogFee ? "Catalog fee" : "Included"}</span>
          <Button variant="secondary" disabled={bad} onClick={() => mutate(() => { row.checkedInAt = at ?? `${TODAY_ISO}T${new Date().toTimeString().slice(0, 5)}`; row.feeAppliedUsd = Number(fee) || undefined; })}><Check aria-hidden />Check in</Button>
        </>
      )}
    </li>
  );
}
