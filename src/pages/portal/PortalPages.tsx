// Passenger portal (Phase 9). Read-mostly: passengers see their voyage, cabin, packages, reservations and
// statement, and can edit their own contact details and password. Bookings change through an agent.
import * as React from "react";
import { Link } from "react-router";
import { ArrowRight, BedDouble, Clock, Crown, KeyRound, MapPin, Wifi } from "lucide-react";
import * as db from "@/mock/data";
import type { Package, RestaurantCategory } from "@/mock/types";
import { mutate, useDb } from "@/mock/store";
import { ageOn, groupStatement, portName, segmentsOf, stateroom, stateroomType, tripSummary, ship as shipOf } from "@/lib/derive";
import { date, dateTime, money, nights as fmtNights, titleCase, TODAY_ISO } from "@/lib/format";
import { useSession } from "@/app/session";
import { usePortalTrip, type MyVoyage } from "@/app/portal-trip";
import { RouteLine, routeFromTrip } from "@/components/domain/route-line";
import { ItineraryTimeline } from "@/components/domain/itinerary";
import { DeckMap, type DeckCabin } from "@/components/domain/deck-map";
import { Count, Money } from "@/components/domain/money";
import { EmptyState } from "@/components/domain/states";
import { KeyValues } from "@/components/domain/table-tools";
import { ChangePasswordDialog } from "@/components/domain/change-password-dialog";
import { StatementView, PrintButton } from "@/components/booking/parts";
import { EMAIL_RE, PHONE_RE } from "@/components/booking/passenger";
import { Button } from "@/components/ui/button";
import { Field, focusFirstInvalid } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tag } from "@/components/ui/misc";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/cn";

const clock = (iso: string) => iso.slice(11, 16);
const daysUntil = (iso?: string) => (iso ? Math.round((Date.parse(iso.slice(0, 10)) - Date.parse(TODAY_ISO)) / 86_400_000) : 0);

/** The portal page frame: a display-serif title, one line of context. */
function PortalHeader({ title, context, actions }: { title: string; context?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="mb-10 flex items-end justify-between gap-6">
      <div><h1 className="font-display text-h2 text-ink">{title}</h1>{context ? <p className="mt-2 text-lead text-ink-2">{context}</p> : null}</div>
      {actions}
    </header>
  );
}

/** Every portal page needs a voyage; passengers whose bookings were all cancelled see this instead. */
function WithVoyage({ children }: { children: (v: MyVoyage, me: number) => React.ReactNode }) {
  useDb();
  const { session } = useSession();
  const { current } = usePortalTrip();
  if (!current || !session?.passengerId) {
    return <EmptyState title="No upcoming voyage" body="When a CARE agent books a voyage for you, its details appear here. To book, contact your agent." action={<Button asChild size="sm" variant="secondary"><Link to="/">CARE Cruise home</Link></Button>} />;
  }
  return <>{children(current, session.passengerId)}</>;
}

const myCabin = (tripId: number, me: number) => db.cabinOccupancy.find((o) => o.tripId === tripId && o.passengerId === me);
const card = "rounded-lg border border-rule bg-surface p-6";

// ================= My voyage =================
export function MyVoyagePage() {
  return <WithVoyage>{(v, me) => {
    const s = tripSummary(v.trip.tripId);
    const sh = shipOf(v.trip.shipId);
    const segs = segmentsOf(v.trip.tripId);
    const first = [...segs].sort((a, b) => a.segmentSequence - b.segmentSequence)[0];
    const days = daysUntil(s.startDate);
    const occ = myCabin(v.trip.tripId, me);
    const st = groupStatement(v.group.groupId);
    const nextRes = db.entReservations.filter((r) => r.groupId === v.group.groupId && db.entReservationGuests.some((x) => x.reservationId === r.reservationId && x.passengerId === me) && r.reservationDatetime)
      .sort((a, b) => a.reservationDatetime!.localeCompare(b.reservationDatetime!))[0];
    const guests = db.groupMembers.filter((m) => m.groupId === v.group.groupId).length;
    return (
      <div>
        <section className="grid grid-cols-12 items-end gap-10">
          <div className="col-span-8">
            <p className="text-base text-ink-2">{sh.shipName}, {fmtNights(s.nights)}</p>
            <h1 className="mt-2 font-display text-display text-ink">{v.trip.tripName}</h1>
            <p className="mt-3 text-lead text-ink-2">Boarding {first ? `${portName(first.portId)}, ` : ""}{date(s.startDate)}{first?.departureDatetime ? `. The ship sails at ${clock(first.departureDatetime)}.` : "."}</p>
          </div>
          <div className="col-span-4 border-l border-rule pl-10">
            <p className="font-display text-display leading-none text-ink tabular-nums"><Count value={Math.max(0, days)} /></p>
            <p className="mt-2 text-base text-ink-2">{days > 0 ? (days === 1 ? "day to go" : "days to go") : "You are at sea"}</p>
          </div>
        </section>

        <section className={cn(card, "mt-10 px-10 py-8")} aria-label="Route">
          <RouteLine stops={routeFromTrip(v.trip.tripId)} variant="hero" />
        </section>

        <div className="mt-10 grid grid-cols-12 gap-10">
          <section className="col-span-7" aria-labelledby="it-h">
            <h2 id="it-h" className="mb-4 font-display text-h3 text-ink">Itinerary</h2>
            <div className={card}><ItineraryTimeline segments={segs} /></div>
          </section>
          <aside className="col-span-5 flex flex-col gap-4" aria-label="At a glance">
            <h2 className="mb-0 font-display text-h3 text-ink">At a glance</h2>
            <GlanceLink to="/portal/cabin" label="Your cabin" value={occ ? <span className="font-mono">{stateroom(occ.stateroomId).cabinNumber}</span> : "Not assigned yet"} detail={occ ? `${stateroomType(stateroom(occ.stateroomId).stateroomTypeId).typeName}, deck ${stateroom(occ.stateroomId).deckNumber}` : "Your agent assigns cabins"} />
            <GlanceLink to="/portal/statement" label="Balance" value={st.balance > 0 ? <Money value={st.balance} /> : st.balance < 0 ? <>Credit <Money value={-st.balance} /></> : "Paid in full"} detail={`${v.group.groupName}, ${guests} guest${guests === 1 ? "" : "s"}`} />
            <GlanceLink to="/portal/entertainment" label="Next on your list" value={nextRes ? db.entertainment.find((e) => e.entertainmentId === nextRes.entertainmentId)!.entertainmentName : "Nothing reserved"} detail={nextRes ? dateTime(nextRes.reservationDatetime!) : "Your agent can reserve shows and activities"} />
          </aside>
        </div>
      </div>
    );
  }}</WithVoyage>;
}

function GlanceLink({ to, label, value, detail }: { to: string; label: string; value: React.ReactNode; detail: string }) {
  return (
    <Link to={to} className="group flex items-center justify-between gap-4 rounded-lg border border-rule bg-surface px-6 py-5 transition-colors duration-(--dur-short) hover:border-rule-strong">
      <span>
        <span className="block text-sm text-muted">{label}</span>
        <span className="mt-1 block text-xl font-medium text-ink tabular-nums">{value}</span>
        <span className="mt-1 block text-sm text-ink-2">{detail}</span>
      </span>
      <ArrowRight className="size-4 text-muted transition-transform duration-(--dur-short) group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

// ================= Cabin =================
export function CabinPage() {
  return <WithVoyage>{(v, me) => {
    const occ = myCabin(v.trip.tripId, me);
    if (!occ) return (<><PortalHeader title="Your cabin" /><EmptyState title="No cabin assigned yet" body="Your agent places each guest in a cabin. Check back, or contact your agent." /></>);
    const room = stateroom(occ.stateroomId);
    const type = stateroomType(room.stateroomTypeId);
    const mates = db.cabinOccupancy.filter((o) => o.tripId === v.trip.tripId && o.stateroomId === room.stateroomId && o.passengerId !== me);
    const s = tripSummary(v.trip.tripId);
    const deckCabins: DeckCabin[] = db.staterooms.filter((x) => x.shipId === room.shipId && x.deckNumber === room.deckNumber)
      .map((x) => ({ room: x, status: x.stateroomId === room.stateroomId ? "selected" : "locked" }));
    const groupCabins = db.stateroomBookings.filter((b) => b.groupId === v.group.groupId && b.status === "ACTIVE" && b.stateroomId !== room.stateroomId);
    return (
      <div>
        <PortalHeader title="Your cabin" context={`${shipOf(room.shipId).shipName}, deck ${room.deckNumber}`} />
        <div className="grid grid-cols-12 gap-10">
          <section className={cn(card, "col-span-4")} aria-labelledby="cab-h">
            <p className="text-sm text-muted">Cabin</p>
            <h2 id="cab-h" className="font-mono text-display leading-none text-ink">{room.cabinNumber}</h2>
            <p className="mt-3 font-display text-h3 text-ink">{type.typeName}</p>
            <KeyValues className="mt-6" items={[
              ["Deck", room.deckNumber],
              ["Location", titleCase(room.location)],
              ["Beds", type.numBeds],
              ["Size", `${type.sizeSqft} sq ft`],
              ["Balconies", type.numBalconies || "None"],
              ["Bathrooms", type.numBathrooms],
            ]} />
          </section>
          <section className="col-span-8" aria-labelledby="mates-h">
            <h2 id="mates-h" className="font-display text-h3 text-ink">Sharing with you</h2>
            {mates.length === 0 ? <p className="mt-3 text-base text-ink-2">You have this cabin to yourself.</p> : (
              <ul className="mt-4 grid list-none grid-cols-2 gap-3 p-0">
                {mates.map((m) => { const p = db.passengers.find((x) => x.passengerId === m.passengerId)!; const age = ageOn(p.dateOfBirth, s.startDate); return (
                  <li key={m.passengerId} className="rounded-md border border-rule bg-surface px-5 py-4">
                    <p className="text-base font-medium text-ink">{p.firstName} {p.lastName}</p>
                    <p className="text-sm text-muted">Age {age} at sailing{age < 5 ? ", shares a bed" : ""}</p>
                  </li>
                ); })}
              </ul>
            )}
            {groupCabins.length ? (
              <>
                <h3 className="mt-8 text-md font-medium text-ink">The rest of {v.group.groupName}</h3>
                <ul className="mt-3 list-none space-y-2 p-0">
                  {groupCabins.map((b) => { const r = stateroom(b.stateroomId); const who = db.cabinOccupancy.filter((o) => o.tripId === v.trip.tripId && o.stateroomId === r.stateroomId).map((o) => db.passengers.find((p) => p.passengerId === o.passengerId)!.firstName); return (
                    <li key={b.stateroomId} className="text-base text-ink-2"><span className="font-mono text-ink">{r.cabinNumber}</span>, deck {r.deckNumber}: {who.length ? who.join(", ") : "not assigned yet"}</li>
                  ); })}
                </ul>
              </>
            ) : null}
          </section>
        </div>
        <section className={cn(card, "mt-10")} aria-labelledby="deck-h">
          <DeckMap cabins={deckCabins} surface="portal" preview interactive={[]}
            title={<div className="flex items-baseline justify-between"><h2 id="deck-h" className="font-display text-h3 text-ink">Where you are on deck {room.deckNumber}</h2><span className="flex items-center gap-2 text-sm text-ink-2"><i className="inline-block size-3 rounded-xs bg-navy-700 ring-2 ring-brass ring-offset-1" aria-hidden />Your cabin</span></div>} />
        </section>
      </div>
    );
  }}</WithVoyage>;
}

// ================= Packages and dining =================
/** Which venues each package opens. The schema has no package-to-venue table, so the UI maps by category
 *  (mockup assumption, listed for the developer). Internet has no venue. */
function accessFor(p: Package): { categories: RestaurantCategory[]; line: string } {
  if (p.packageCategory === "BEVERAGE") return p.minAge ? { categories: ["BAR"], line: "Drinks at every bar, including cocktails and wine" } : { categories: ["BAR"], line: "Soft drinks and juice at every bar" };
  if (p.packageCategory === "DINING") return { categories: ["SPECIALTY"], line: p.pricingUnit === "PER_TRIP" ? "Three dinners at any specialty restaurant" : "Dinner at a specialty restaurant every night" };
  return { categories: [], line: "Wi-Fi across the ship" };
}
const CAT_LABEL: Record<RestaurantCategory, string> = { BUFFET: "Buffet", SPECIALTY: "Specialty", CAFE: "Café", BAR: "Bar" };
const hours = (o: string, c: string) => (o.startsWith("00:00") && c.startsWith("23:59") ? "Open 24 hours" : `${o.slice(0, 5)} to ${c.slice(0, 5)}`);

export function PackagesPage() {
  return <WithVoyage>{(v, me) => {
    const mine = db.passengerPackages.filter((p) => p.passengerId === me && p.tripId === v.trip.tripId).map((p) => db.packages.find((x) => x.packageId === p.packageId)!);
    const unlocked = new Set(mine.flatMap((p) => accessFor(p).categories));
    const rest = db.restaurants.filter((r) => r.shipId === v.trip.shipId).sort((a, b) => a.floorNumber - b.floorNumber || a.restaurantName.localeCompare(b.restaurantName));
    return (
      <div>
        <PortalHeader title="Packages and dining" context={`What you have on ${v.trip.tripName}, and where to eat and drink on ${shipOf(v.trip.shipId).shipName}.`} />
        <section aria-labelledby="pk-h">
          <h2 id="pk-h" className="mb-4 font-display text-h3 text-ink">Your packages</h2>
          {mine.length === 0 ? <EmptyState title="No packages on this voyage" body="Drinks, dining and internet packages can be added by your agent before you sail." /> : (
            <ul className="grid list-none grid-cols-3 gap-4 p-0">
              {mine.map((p) => { const a = accessFor(p); return (
                <li key={p.packageId} className={card}>
                  <div className="flex items-start justify-between gap-3"><p className="text-md font-medium text-ink">{p.packageName}</p>{p.packageCategory === "INTERNET" ? <Wifi className="size-4 text-brass-ink" aria-hidden /> : null}</div>
                  <p className="mt-1 text-sm text-muted">{titleCase(p.packageCategory)}, whole voyage{p.minAge ? `, ${p.minAge} and over` : ""}</p>
                  <p className="mt-4 text-base text-ink-2">{a.line}</p>
                </li>
              ); })}
            </ul>
          )}
        </section>
        <section className="mt-12" aria-labelledby="rs-h">
          <div className="mb-4 flex items-baseline justify-between"><h2 id="rs-h" className="font-display text-h3 text-ink">Restaurants and bars</h2><span className="text-sm text-muted">By deck, lowest first</span></div>
          <ul className="list-none divide-y divide-rule rounded-lg border border-rule bg-surface p-0">
            {rest.map((r) => (
              <li key={r.restaurantId} className="grid grid-cols-12 items-center gap-4 px-6 py-4">
                <span className="col-span-4"><span className="block text-base font-medium text-ink">{r.restaurantName}</span><span className="block text-sm text-muted">{r.servesDesc}</span></span>
                <span className="col-span-2 text-base text-ink-2">{CAT_LABEL[r.category]}{r.cuisine ? `, ${r.cuisine}` : ""}</span>
                <span className="col-span-2 flex items-center gap-1.5 text-base text-ink-2"><MapPin className="size-4 text-muted" aria-hidden />Deck {r.floorNumber}</span>
                <span className="col-span-2 flex items-center gap-1.5 text-base text-ink-2 tabular-nums"><Clock className="size-4 text-muted" aria-hidden />{hours(r.openTime, r.closeTime)}</span>
                <span className="col-span-2 text-right">{unlocked.has(r.category) ? <Tag tone="navy">In your package</Tag> : null}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }}</WithVoyage>;
}

// ================= Entertainment =================
export function EntertainmentPage() {
  return <WithVoyage>{(v, me) => {
    const res = db.entReservations.filter((r) => r.groupId === v.group.groupId).sort((a, b) => (a.reservationDatetime ?? "9").localeCompare(b.reservationDatetime ?? "9"));
    return (
      <div>
        <PortalHeader title="Entertainment" context={`Reservations for ${v.group.groupName}. Shows and activities are included unless a fee is shown; fees are charged when you check in.`} />
        {res.length === 0 ? <EmptyState title="Nothing reserved yet" body="Your agent can reserve shows, the spa and activities for your group before you sail." /> : (
          <ul className="flex list-none flex-col gap-4 p-0">
            {res.map((r) => {
              const e = db.entertainment.find((x) => x.entertainmentId === r.entertainmentId)!;
              const guests = db.entReservationGuests.filter((x) => x.reservationId === r.reservationId);
              const meIn = guests.find((g) => g.passengerId === me);
              const decks = [...new Set(db.entertainmentUnits.filter((u) => u.shipId === v.trip.shipId && u.entertainmentId === e.entertainmentId).map((u) => u.floorNumber))].sort((a, b) => a - b);
              return (
                <li key={r.reservationId} className={cn(card, "grid grid-cols-12 gap-6")}>
                  <div className="col-span-3">
                    <p className="font-display text-h3 text-ink">{r.reservationDatetime ? date(r.reservationDatetime) : "Any time"}</p>
                    <p className="text-base text-ink-2 tabular-nums">{r.reservationDatetime ? clock(r.reservationDatetime) : "Not scheduled"}</p>
                  </div>
                  <div className="col-span-6">
                    <p className="text-md font-medium text-ink">{e.entertainmentName}</p>
                    <p className="text-sm text-muted">{decks.length ? `Deck ${decks.join(" or ")}` : "Onboard"}{e.minAge ? `, ${e.minAge} and over` : ""}</p>
                    <p className="mt-3 text-base text-ink-2">{guests.map((g) => { const p = db.passengers.find((x) => x.passengerId === g.passengerId)!; return g.passengerId === me ? "You" : p.firstName; }).join(", ")}</p>
                  </div>
                  <div className="col-span-3 flex flex-col items-end gap-2 text-right">
                    {e.feeUsd ? <span className="text-base text-ink tabular-nums">{money(e.feeUsd)} a guest</span> : <span className="text-base text-ink-2">Included</span>}
                    {meIn?.checkedInAt ? <Tag tone="success">You checked in</Tag> : !meIn ? <Tag>Not including you</Tag> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }}</WithVoyage>;
}

// ================= Statement =================
export function StatementPage() {
  return <WithVoyage>{(v) => {
    const st = groupStatement(v.group.groupId);
    const lead = db.groupMembers.find((m) => m.groupId === v.group.groupId && m.isLead);
    const leadName = lead ? (() => { const p = db.passengers.find((x) => x.passengerId === lead.passengerId)!; return `${p.firstName} ${p.lastName}`; })() : undefined;
    return (
      <div>
        <PortalHeader title="Statement" context={<>For {v.group.groupName}{leadName ? <>, lead guest <span className="inline-flex items-center gap-1"><Crown className="size-4 text-brass-ink" aria-hidden />{leadName}</span></> : null}. To pay, contact your agent.</>} actions={<PrintButton />} />
        <div className="mb-8 grid grid-cols-3 gap-4">
          <div className={card}><p className="text-sm text-muted">Charges</p><p className="mt-1 text-xl font-medium text-ink tabular-nums"><Money value={st.charges} /></p></div>
          <div className={card}><p className="text-sm text-muted">Paid</p><p className="mt-1 text-xl font-medium text-ink tabular-nums"><Money value={st.paid - st.refunded} /></p>{st.refunded ? <p className="text-sm text-muted">{money(st.refunded)} refunded</p> : null}</div>
          <div className={cn(card, st.balance > 0 && "border-warning")}><p className="text-sm text-muted">{st.balance < 0 ? "Credit due to you" : "Balance"}</p><p className="mt-1 text-xl font-medium text-ink tabular-nums">{st.balance > 0 ? <Money value={st.balance} /> : st.balance < 0 ? <>Credit <Money value={-st.balance} /></> : "Paid in full"}</p></div>
        </div>
        <StatementView groupId={v.group.groupId} printable />
      </div>
    );
  }}</WithVoyage>;
}

// ================= Profile =================
export function ProfilePage() {
  useDb();
  const { session } = useSession();
  const p = db.passengers.find((x) => x.passengerId === session?.passengerId);
  const acct = db.userAccounts.find((a) => db.passengerAccounts.some((pa) => pa.accountId === a.accountId && pa.passengerId === p?.passengerId));
  const [f, setF] = React.useState(() => ({ email: p?.email ?? "", phone: p?.phone ?? "", streetAddress: p?.streetAddress ?? "", city: p?.city ?? "", state: p?.state ?? "", country: p?.country ?? "", postalCode: p?.postalCode ?? "" }));
  const [tried, setTried] = React.useState(false);
  const [pw, setPw] = React.useState(false);
  if (!p) return null;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const other = db.passengers.filter((x) => x.passengerId !== p.passengerId);
  const errs: Partial<Record<keyof typeof f, string>> = {
    email: !EMAIL_RE.test(f.email.trim()) ? "Enter an email like name@example.com." : other.some((x) => x.email.toLowerCase() === f.email.trim().toLowerCase()) ? "This email is on another guest's record. Contact your agent." : undefined,
    phone: !PHONE_RE.test(f.phone.trim()) ? "Enter a phone number with 7 or more digits." : other.some((x) => x.phone.replace(/\D/g, "") === f.phone.replace(/\D/g, "")) ? "This phone is on another guest's record. Contact your agent." : undefined,
    streetAddress: !f.streetAddress.trim() ? "Enter your street address." : undefined,
    city: !f.city.trim() ? "Enter your city." : undefined,
    country: !f.country.trim() ? "Enter your country." : undefined,
  };
  const dirty = (Object.keys(f) as (keyof typeof f)[]).some((k) => (f[k] ?? "") !== ((p[k] as string | undefined) ?? ""));
  const emailChanged = f.email.trim().toLowerCase() !== p.email.toLowerCase();
  const err = (k: keyof typeof f) => (tried ? errs[k] : undefined);
  function save(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (Object.values(errs).some(Boolean)) { focusFirstInvalid(); return; }
    mutate(() => { Object.assign(p!, { ...f, email: f.email.trim(), state: f.state.trim() || undefined, postalCode: f.postalCode.trim() || undefined }); });
    setTried(false);
    toast.success("Contact details saved");
  }
  return (
    <div>
      <PortalHeader title="Profile" context="Your contact details. Your name and date of birth are on your travel documents; to change them, contact your agent." />
      <div className="grid grid-cols-12 gap-10">
        <form className={cn(card, "col-span-8")} onSubmit={save} noValidate>
          <h2 className="font-display text-h3 text-ink">Contact details</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-6">
            <Field id="pf-email" label="Email" error={err("email")} helper={emailChanged && !errs.email ? `You still sign in as ${acct?.username}.` : undefined}><Input type="email" value={f.email} onChange={set("email")} autoComplete="email" /></Field>
            <Field id="pf-phone" label="Phone" error={err("phone")}><Input type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></Field>
            <Field id="pf-street" label="Street address" error={err("streetAddress")} className="col-span-2"><Input value={f.streetAddress} onChange={set("streetAddress")} autoComplete="street-address" /></Field>
            <Field id="pf-city" label="City" error={err("city")}><Input value={f.city} onChange={set("city")} autoComplete="address-level2" /></Field>
            <Field id="pf-state" label="State or region" optional><Input value={f.state} onChange={set("state")} autoComplete="address-level1" /></Field>
            <Field id="pf-country" label="Country" error={err("country")}><Input value={f.country} onChange={set("country")} autoComplete="country-name" /></Field>
            <Field id="pf-post" label="Postal code" optional><Input value={f.postalCode} onChange={set("postalCode")} autoComplete="postal-code" /></Field>
          </div>
          <div className="mt-4 flex items-center justify-end gap-3">
            {dirty ? <Button type="button" variant="ghost" onClick={() => { setF({ email: p.email, phone: p.phone, streetAddress: p.streetAddress, city: p.city, state: p.state ?? "", country: p.country, postalCode: p.postalCode ?? "" }); setTried(false); }}>Discard changes</Button> : null}
            <Button type="submit" variant="primary" disabled={!dirty}>Save details</Button>
          </div>
        </form>
        <aside className="col-span-4 flex flex-col gap-4">
          <section className={card}>
            <h2 className="font-display text-h3 text-ink">{p.firstName} {p.lastName}</h2>
            <KeyValues className="mt-4" items={[["Date of birth", date(p.dateOfBirth)], ["Nationality", p.nationality], ["Gender", titleCase(p.gender)]]} />
          </section>
          <section className={card}>
            <h2 className="font-display text-h3 text-ink">Sign-in</h2>
            <p className="mt-4 text-sm text-muted">Username</p>
            <p className="text-base text-ink">{acct?.username}</p>
            <Button className="mt-4" variant="secondary" onClick={() => setPw(true)}><KeyRound aria-hidden />Change password</Button>
          </section>
          <p className="flex items-start gap-2 text-sm text-ink-2"><BedDouble className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />Bookings, cabins and payments are handled by your CARE agent.</p>
        </aside>
      </div>
      <ChangePasswordDialog open={pw} onOpenChange={setPw} username={acct?.username ?? ""} />
    </div>
  );
}
