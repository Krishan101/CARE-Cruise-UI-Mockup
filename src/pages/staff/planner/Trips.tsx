// Trips list (Phase 7, Trips and bookings or Admin). Start and end port, dates and nights are derived from the
// itinerary, never stored. Cancelling a trip with bookings cancels its groups and releases their cabins.
import * as React from "react";
import { plural } from "@/lib/format";
import { Link, useNavigate, useSearchParams } from "react-router";
import { MoreHorizontal, Plus } from "lucide-react";
import * as db from "@/mock/data";
import type { Trip, TripStatus } from "@/mock/types";
import { mutate, useDb, removeWhere } from "@/mock/store";
import { tripSummary, portName, ship as shipOf } from "@/lib/derive";
import { dateRange, titleCase, TODAY_ISO } from "@/lib/format";
import { PageHeader } from "@/components/domain/page-header";
import { SearchBox, TableFrame, Toolbar, useSort, RowAction } from "@/components/domain/table-tools";
import { EmptyState } from "@/components/domain/states";
import { RouteLine, routeFromTrip } from "@/components/domain/route-line";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { Checkbox, ChoiceRow } from "@/components/ui/choice";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/overlay";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SortTh, Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { Tag, type Tone } from "@/components/ui/misc";
import { toast } from "@/components/ui/toaster";

export const STATUS_TONE: Record<TripStatus, Tone> = { DRAFT: "neutral", ON_SALE: "info", DEPARTED: "navy", COMPLETED: "success", CANCELLED: "danger" };
export const statusLabel = (s: TripStatus) => (s === "ON_SALE" ? "On sale" : titleCase(s));

export function tripStats(t: Trip) {
  const cabins = db.staterooms.filter((s) => s.shipId === t.shipId).length;
  const priced = db.tripStaterooms.filter((p) => p.tripId === t.tripId).length;
  const booked = db.stateroomBookings.filter((b) => b.tripId === t.tripId && b.status === "ACTIVE").length;
  const groups = db.guestGroups.filter((g) => g.tripId === t.tripId && g.status === "ACTIVE");
  return { cabins, priced, booked, groups };
}

export function TripsPage() {
  useDb();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "", status = params.get("status") ?? "ACTIVE", shipF = params.get("ship") ?? "ALL";
  const set = (k: string, v: string, def: string) => { const n = new URLSearchParams(params); if (v && v !== def) n.set(k, v); else n.delete(k); setParams(n, { replace: true }); };
  const [cancelId, setCancelId] = React.useState<number | null>(null);
  const sort = useSort<"start" | "name" | "nights">("start");

  const rows = sort.sort(db.trips.filter((t) =>
    (status === "ALL" || (status === "ACTIVE" ? t.status !== "CANCELLED" : t.status === status)) &&
    (shipF === "ALL" || t.shipId === Number(shipF)) &&
    (!q || `${t.tripName} ${segmentsText(t.tripId)}`.toLowerCase().includes(q.toLowerCase()))),
  (t, k) => (k === "name" ? t.tripName : k === "nights" ? tripSummary(t.tripId).nights : tripSummary(t.tripId).startDate ?? "9999"));

  return (
    <div>
      <PageHeader title="Trips" context="Cruises and their itineraries. Ports, dates and nights come from the port calls." actions={<Button asChild variant="primary"><Link to="/staff/trips/new"><Plus aria-hidden />New trip</Link></Button>} />
      <Toolbar>
        <SearchBox value={q} onChange={(v) => set("q", v, "")} placeholder="Search trip or port" />
        <Select value={status} onValueChange={(v) => set("status", v, "ACTIVE")}>
          <SelectTrigger className="w-48" aria-label="Status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ACTIVE">Not cancelled</SelectItem><SelectItem value="ALL">All statuses</SelectItem>
            {(["DRAFT", "ON_SALE", "CANCELLED"] as TripStatus[]).map((s) => <SelectItem key={s} value={s}>{statusLabel(s)}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={shipF} onValueChange={(v) => set("ship", v, "ALL")}>
          <SelectTrigger className="w-48" aria-label="Ship"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="ALL">All ships</SelectItem>{db.ships.map((s) => <SelectItem key={s.shipId} value={String(s.shipId)}>{s.shipName}</SelectItem>)}</SelectContent>
        </Select>
      </Toolbar>

      {rows.length === 0 ? (
        <EmptyState title="No trips match these filters" body="Change the filters, or plan a new trip." action={<Button asChild size="sm" variant="primary"><Link to="/staff/trips/new">New trip</Link></Button>} />
      ) : (
        <TableFrame footer={`${rows.length} trips`}>
          <Table>
            <THead><tr>
              <SortTh dir={sort.dirFor("name")} onSort={() => sort.toggle("name")}>Trip</SortTh>
              <Th className="w-56">Route</Th>
              <SortTh dir={sort.dirFor("start")} onSort={() => sort.toggle("start")}>Dates</SortTh>
              <SortTh align="right" className="w-24" dir={sort.dirFor("nights")} onSort={() => sort.toggle("nights")}>Nights</SortTh>
              <Th align="right" className="w-28">Priced</Th><Th align="right" className="w-24">Booked</Th><Th>Status</Th><Th className="w-12"><span className="sr-only">Actions</span></Th>
            </tr></THead>
            <TBody>
              {rows.map((t) => {
                const s = tripSummary(t.tripId); const st = tripStats(t);
                return (
                  <Tr key={t.tripId} muted={t.status === "CANCELLED"} className="cursor-pointer" onClick={() => nav(`/staff/trips/${t.tripId}`)}>
                    <Td><RowAction to={`/staff/trips/${t.tripId}`} className="block">{t.tripName}</RowAction><span className="block text-sm whitespace-nowrap text-muted">{shipOf(t.shipId).shipName}, {s.startPortId === s.endPortId ? `round trip from ${portName(s.startPortId)}` : `${portName(s.startPortId)} to ${portName(s.endPortId)}`}</span></Td>
                    <Td><RouteLine stops={routeFromTrip(t.tripId)} variant="inline" draw={false} /></Td>
                    <Td className="whitespace-nowrap">{dateRange(s.startDate, s.endDate)}</Td>
                    <Td align="right">{s.nights}</Td>
                    <Td align="right" className="whitespace-nowrap">{st.priced === 0 ? <span className="text-muted">None</span> : `${st.priced} of ${st.cabins}`}</Td>
                    <Td align="right">{st.booked}</Td>
                    <Td className="keep"><Tag tone={STATUS_TONE[t.status]}>{statusLabel(t.status)}</Tag></Td>
                    <Td align="right" className="keep" onClick={(e) => e.stopPropagation()}>
                      <Menu>
                        <MenuTrigger asChild><Button size="icon-sm" variant="ghost" aria-label={`Actions for ${t.tripName}`}><MoreHorizontal aria-hidden /></Button></MenuTrigger>
                        <MenuContent>
                          <MenuItem onSelect={() => nav(`/staff/trips/${t.tripId}`)}>Edit itinerary</MenuItem>
                          <MenuItem disabled={t.status === "CANCELLED"} onSelect={() => nav(`/staff/pricing?trip=${t.tripId}`)}>Price cabins</MenuItem>
                          {t.status === "DRAFT" ? <MenuItem disabled={st.priced === 0} onSelect={() => { mutate(() => { t.status = "ON_SALE"; }); toast.success(`${t.tripName} is on sale`); }}>Put on sale{st.priced === 0 ? " (price cabins first)" : ""}</MenuItem> : null}
                          {t.status === "ON_SALE" ? <MenuItem disabled={st.booked > 0} onSelect={() => mutate(() => { t.status = "DRAFT"; })}>Back to draft{st.booked > 0 ? " (has bookings)" : ""}</MenuItem> : null}
                          <MenuSeparator />
                          <MenuItem tone="danger" disabled={t.status === "CANCELLED" || (s.startDate ?? "") < TODAY_ISO} onSelect={() => setCancelId(t.tripId)}>Cancel trip</MenuItem>
                        </MenuContent>
                      </Menu>
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        </TableFrame>
      )}
      <CancelTripDialog tripId={cancelId} onClose={() => setCancelId(null)} />
    </div>
  );
}

const segmentsText = (tripId: number) => db.tripSegments.filter((s) => s.tripId === tripId).map((s) => portName(s.portId)).join(" ");

function CancelTripDialog({ tripId, onClose }: { tripId: number | null; onClose: () => void }) {
  const trip = db.trips.find((t) => t.tripId === tripId);
  const [reason, setReason] = React.useState(""); const [ack, setAck] = React.useState(false); const [tried, setTried] = React.useState(false);
  React.useEffect(() => { setReason(""); setAck(false); setTried(false); }, [tripId]);
  if (!trip) return null;
  const st = tripStats(trip);
  const paid = db.payments.filter((p) => st.groups.some((g) => g.groupId === p.groupId)).reduce((a, p) => a + (p.paymentType === "PAYMENT" ? p.amountUsd : -p.amountUsd), 0);
  const needsAck = st.groups.length > 0;
  function confirm() {
    setTried(true);
    if (!reason.trim() || (needsAck && !ack)) return;
    mutate(() => {
      trip!.status = "CANCELLED";
      for (const g of st.groups) { g.status = "CANCELLED"; g.cancelledDate = TODAY_ISO; g.cancelReason = `Trip cancelled: ${reason.trim()}`; }
      for (const b of db.stateroomBookings.filter((b) => b.tripId === trip!.tripId)) b.status = "CANCELLED";
      removeWhere(db.cabinOccupancy, (o) => o.tripId === trip!.tripId);
    });
    toast.success(`${trip!.tripName} cancelled`, needsAck ? { description: `${plural(st.groups.length, "group")} cancelled. Refunds are due on their statements.` } : undefined);
    onClose();
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Cancel {trip.tripName}?</DialogTitle>
        <DialogDescription>
          {needsAck ? `${plural(st.groups.length, "active group")} ${st.groups.length === 1 ? "holds" : "hold"} ${plural(st.booked, "cabin")}. Cancelling the trip cancels every group, releases the cabins, and shows ${paid.toLocaleString("en-US", { style: "currency", currency: "USD" })} paid so far as refunds due.` : "No one has booked it yet. The trip stays in the list as cancelled."}
        </DialogDescription>
        <div className="mt-4">
          <Field id="ct-reason" label="Reason" error={tried && !reason.trim() ? "Enter a reason. It is recorded on each group." : undefined}><Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example, ship maintenance moved forward" /></Field>
          {needsAck ? <ChoiceRow control={<Checkbox checked={ack} onCheckedChange={(v) => setAck(v === true)} />} hint={tried && !ack ? "Confirm to continue" : undefined}>I understand {st.groups.length === 1 ? "1 group" : `${st.groups.length} groups`} will be cancelled</ChoiceRow> : null}
        </div>
        <DialogFooter><DialogClose asChild><Button variant="ghost">Keep trip</Button></DialogClose><Button variant="danger-solid" onClick={confirm}>Cancel trip</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
