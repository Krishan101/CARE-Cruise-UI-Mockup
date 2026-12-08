// Cabin pricing (Phase 7). Choose which of the ship’s cabins a trip offers and at what nightly price
// (AK_TRIP_STATEROOM). Select cabins on the deck map, then set a price and an optional per-guest surcharge.
// Booked cabins keep the price they were sold at. Location averages warn when FORWARD < AFTER < LEFT < RIGHT breaks.
import * as React from "react";
import { Link, useSearchParams } from "react-router";
import { AlertTriangle, Check } from "lucide-react";
import * as db from "@/mock/data";
import type { Location } from "@/mock/types";
import { mutate, removeWhere, useDb } from "@/mock/store";
import { withUndo } from "@/components/ui/undo";
import { tripSummary, ship as shipOf, stateroomType } from "@/lib/derive";
import { LOCATION_ORDER, locationOrderWarning } from "@/lib/rules";
import { dateRange, money, titleCase } from "@/lib/format";
import { PageHeader } from "@/components/domain/page-header";
import { EmptyState } from "@/components/domain/states";
import { TableFrame } from "@/components/domain/table-tools";
import { DeckMap, type DeckCabin } from "@/components/domain/deck-map";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { InputAddon } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/cn";

export function CabinPricingPage() {
  useDb();
  const [params, setParams] = useSearchParams();
  const trips = db.trips.filter((t) => t.status !== "CANCELLED");
  const trip = trips.find((t) => t.tripId === Number(params.get("trip"))) ?? trips[0];
  if (!trip) return <EmptyState title="No trips to price" body="Create a trip first, then come back to choose which cabins it offers." action={<Button asChild size="sm" variant="primary"><Link to="/staff/trips/new">New trip</Link></Button>} />;
  return <PricingFor key={trip.tripId} tripId={trip.tripId} onTrip={(id) => setParams({ trip: String(id) }, { replace: true })} trips={trips} />;
}

function PricingFor({ tripId, trips, onTrip }: { tripId: number; trips: typeof db.trips; onTrip: (id: number) => void }) {
  const trip = db.trips.find((t) => t.tripId === tripId)!;
  const s = tripSummary(tripId);
  const rooms = db.staterooms.filter((r) => r.shipId === trip.shipId);
  const decks = [...new Set(rooms.map((r) => r.deckNumber))].sort((a, b) => a - b);
  const [deck, setDeck] = React.useState(decks[0]);
  const [picked, setPicked] = React.useState<Set<number>>(new Set());
  const [price, setPrice] = React.useState("");
  const [extra, setExtra] = React.useState("");
  const [tried, setTried] = React.useState(false);

  const priceOf = new Map(db.tripStaterooms.filter((p) => p.tripId === tripId).map((p) => [p.stateroomId, p]));
  const booked = new Set(db.stateroomBookings.filter((b) => b.tripId === tripId && b.status === "ACTIVE").map((b) => b.stateroomId));
  const onDeck = rooms.filter((r) => r.deckNumber === deck);
  const cabins: DeckCabin[] = onDeck.map((room) => {
    const p = priceOf.get(room.stateroomId);
    return {
      room, price: p?.pricePerNightUsd, extra: p?.extraPricePerPaxNight,
      status: booked.has(room.stateroomId) ? "booked" : picked.has(room.stateroomId) ? "selected" : p ? "available" : "unpriced",
      note: booked.has(room.stateroomId) ? "Booked. Keeps the price it was sold at." : p ? "Offered on this trip" : "Not offered on this trip yet",
    };
  });

  // Location averages for the whole trip (rule 8 guidance)
  const avg = (loc: Location) => { const ps = rooms.filter((r) => r.location === loc).map((r) => priceOf.get(r.stateroomId)?.pricePerNightUsd).filter((x): x is number => x != null); return ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : undefined; };
  const avgs = Object.fromEntries(LOCATION_ORDER.map((l) => [l, avg(l)])) as Partial<Record<Location, number>>;
  const warning = locationOrderWarning(avgs);
  const pricedCount = priceOf.size;

  const priceErr = !/^\d+(\.\d{1,2})?$/.test(price.trim()) ? "Enter a price like 189 or 189.50." : undefined;
  const extraErr = extra.trim() && !/^\d+(\.\d{1,2})?$/.test(extra.trim()) ? "Enter an amount, or leave empty." : undefined;
  const sel = [...picked];
  const selPriced = sel.filter((id) => priceOf.has(id));

  function toggle(id: number) { setPicked((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; }); }
  function selectWhere(pred: (id: number) => boolean) { setPicked(new Set(onDeck.map((r) => r.stateroomId).filter((id) => !booked.has(id) && pred(id)))); }
  function apply() {
    setTried(true);
    if (priceErr || extraErr || !sel.length) return;
    mutate(() => {
      for (const id of sel) {
        const row = db.tripStaterooms.find((p) => p.tripId === tripId && p.stateroomId === id);
        const v = { pricePerNightUsd: Number(price), extraPricePerPaxNight: extra.trim() ? Number(extra) : undefined };
        if (row) Object.assign(row, v); else db.tripStaterooms.push({ tripId, stateroomId: id, ...v });
      }
    });
    toast.success(`${sel.length} cabin${sel.length === 1 ? "" : "s"} priced at ${money(Number(price))} a night`);
    setPicked(new Set()); setTried(false);
  }
  function stopOffering() {
    const n = selPriced.length;
    withUndo(`${n} cabin${n === 1 ? "" : "s"} no longer offered`, () => removeWhere(db.tripStaterooms, (p) => p.tripId === tripId && selPriced.includes(p.stateroomId)));
    setPicked(new Set());
  }

  return (
    <div>
      <PageHeader title="Cabin pricing" context={`${shipOf(trip.shipId).shipName}, ${dateRange(s.startDate, s.endDate)}, ${s.nights} nights`}
        actions={<Select value={String(tripId)} onValueChange={(v) => onTrip(Number(v))}>
          <SelectTrigger className="w-72" aria-label="Trip"><SelectValue /></SelectTrigger>
          <SelectContent>{trips.map((t) => <SelectItem key={t.tripId} value={String(t.tripId)}>{t.tripName}, {dateRange(tripSummary(t.tripId).startDate, tripSummary(t.tripId).endDate)}</SelectItem>)}</SelectContent>
        </Select>} />

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-9">
          <div className="mb-4 flex flex-col items-start gap-3">
            <div role="tablist" aria-label="Deck" className="flex flex-wrap gap-1 rounded-sm bg-paper-2 p-1">
              {decks.map((d) => {
                const n = rooms.filter((r) => r.deckNumber === d), np = n.filter((r) => priceOf.has(r.stateroomId)).length;
                return (
                  <button key={d} type="button" role="tab" aria-selected={d === deck} onClick={() => { setDeck(d); setPicked(new Set()); }}
                    className={cn("h-8 rounded-xs px-3 text-base whitespace-nowrap transition-colors duration-(--dur-short)", d === deck ? "bg-surface font-medium text-ink shadow-card" : "text-ink-2 hover:text-ink")}>
                    Deck {d} <span className="text-sm text-muted tabular-nums">{np}/{n.length}</span>
                  </button>
                );
              })}
            </div>
            <div className="-ml-3 flex flex-wrap items-center gap-1 text-sm">
              <span className="sr-only">Quick select</span>
              <Button size="sm" variant="ghost" onClick={() => selectWhere(() => true)}>Select deck</Button>
              <Button size="sm" variant="ghost" onClick={() => selectWhere((id) => !priceOf.has(id))}>Select not priced</Button>
              {LOCATION_ORDER.map((l) => <Button key={l} size="sm" variant="ghost" onClick={() => selectWhere((id) => db.staterooms.find((r) => r.stateroomId === id)!.location === l)}>{titleCase(l)}</Button>)}
              {picked.size ? <Button size="sm" variant="ghost" onClick={() => setPicked(new Set())}>Clear</Button> : null}
            </div>
          </div>
          <div className="rounded-md border border-rule bg-surface p-6">
            <DeckMap cabins={cabins} interactive={["available", "selected", "unpriced"]} selectedLabel="Selected to price" onToggle={toggle}
              title={<p className="text-md font-medium text-ink">Deck {deck}<span className="ml-2 text-sm font-normal text-muted">Select cabins, then set their price on the right</span></p>} />
          </div>

          <h2 className="mt-8 mb-3 text-md font-medium text-ink">Average price by location, whole trip</h2>
          {warning ? <p role="status" className="mb-3 flex items-center gap-2 rounded-md bg-warning-soft px-4 py-2.5 text-base text-ink"><AlertTriangle className="size-4 shrink-0 text-warning" aria-hidden />{warning}</p> : null}
          <TableFrame>
            <Table>
              <THead><tr><Th>Location</Th><Th align="right">Offered</Th><Th align="right">Lowest</Th><Th align="right">Average</Th><Th align="right">Highest</Th><Th>Order</Th></tr></THead>
              <TBody>
                {LOCATION_ORDER.map((l, i) => {
                  const ps = rooms.filter((r) => r.location === l).map((r) => priceOf.get(r.stateroomId)?.pricePerNightUsd).filter((x): x is number => x != null);
                  const prev = i > 0 ? avgs[LOCATION_ORDER[i - 1]] : undefined;
                  const ok = avgs[l] == null || prev == null || avgs[l]! >= prev;
                  return (
                    <Tr key={l}>
                      <Td><span className="inline-flex items-center gap-2"><span className={cn("size-3 rounded-xs", { FORWARD: "bg-loc-forward", AFTER: "bg-loc-after", LEFT: "bg-loc-left", RIGHT: "bg-loc-right" }[l])} aria-hidden />{titleCase(l)}</span></Td>
                      <Td align="right">{ps.length} of {rooms.filter((r) => r.location === l).length}</Td>
                      <Td align="right">{ps.length ? money(Math.min(...ps)) : "None"}</Td>
                      <Td align="right" className="font-medium">{avgs[l] != null ? money(avgs[l]!) : "None"}</Td>
                      <Td align="right">{ps.length ? money(Math.max(...ps)) : "None"}</Td>
                      <Td>{ok ? <span className="inline-flex items-center gap-1.5 text-sm text-success"><Check className="size-4" aria-hidden />In order</span> : <span className="inline-flex items-center gap-1.5 text-sm font-medium text-danger"><AlertTriangle className="size-4" aria-hidden />Below {titleCase(LOCATION_ORDER[i - 1])}</span>}</Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </TableFrame>
        </div>

        <aside className="col-span-3">
          <div className="sticky top-20 flex flex-col gap-4">
            <section className="rounded-md border border-rule bg-surface p-5" aria-labelledby="sel-h">
              <h2 id="sel-h" className="text-md font-medium text-ink">{sel.length ? `${sel.length} cabin${sel.length === 1 ? "" : "s"} selected` : "No cabins selected"}</h2>
              {sel.length ? (
                <p className="mt-1 text-sm text-ink-2">{[...new Set(sel.map((id) => stateroomType(db.staterooms.find((r) => r.stateroomId === id)!.stateroomTypeId).typeName))].join(", ")}</p>
              ) : <p className="mt-1 text-sm text-ink-2">Select cabins on the deck map. Booked cabins cannot be selected.</p>}
              <form noValidate className="mt-4 flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); apply(); }}>
                <Field id="pr-price" label="Price per night" helper="For the whole cabin" error={tried ? priceErr : undefined}><InputAddon before="$" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} disabled={!sel.length} /></Field>
                <Field id="pr-extra" label="Surcharge per guest" optional helper="Per guest aged 5+, per night" error={extraErr}><InputAddon before="$" inputMode="decimal" value={extra} onChange={(e) => setExtra(e.target.value)} disabled={!sel.length} /></Field>
                <Button type="submit" variant="primary" disabled={!sel.length}>Price {sel.length || ""} cabin{sel.length === 1 ? "" : "s"}</Button>
                {selPriced.length ? <Button variant="danger" onClick={stopOffering}>Stop offering {selPriced.length}</Button> : null}
              </form>
            </section>
            <section className="rounded-md border border-rule bg-surface p-5">
              <p className="text-sm text-ink-2">Offered on this trip</p>
              <p className="text-xl font-medium text-ink tabular-nums">{pricedCount} of {rooms.length}</p>
              <p className="text-sm text-muted tabular-nums">{booked.size} booked</p>
              {trip.status === "DRAFT" ? (
                <Button className="mt-4 w-full" variant="secondary" disabled={!pricedCount} onClick={() => { mutate(() => { trip.status = "ON_SALE"; }); toast.success(`${trip.tripName} is on sale`); }}>Put trip on sale</Button>
              ) : null}
              <Button asChild className="mt-2 w-full" variant="ghost"><Link to={`/staff/trips/${tripId}`}>Edit itinerary</Link></Button>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
}
