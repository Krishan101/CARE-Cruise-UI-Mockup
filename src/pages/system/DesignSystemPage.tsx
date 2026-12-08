// Living style guide: every component in its states, driven by the provisional mock data.
import * as React from "react";
import { ArrowRight, Copy, MoreHorizontal, Pencil, Plus, Search, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, InputAddon, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox, ChoiceRow, Radio, RadioGroup, Switch } from "@/components/ui/choice";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger, Popover, PopoverContent, PopoverTrigger, Tooltip } from "@/components/ui/overlay";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SortTh, Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { Kbd, Separator, Tag } from "@/components/ui/misc";
import { toast } from "@/components/ui/toaster";
import { Logo, Mark } from "@/components/domain/logo";
import { Count, Money } from "@/components/domain/money";
import { Stat, StatRow } from "@/components/domain/stat";
import { EmptyState, ErrorState, ErrorSummary, LoadingRows, LockedBanner } from "@/components/domain/states";
import { BedMeter } from "@/components/domain/bed-meter";
import { RouteLine, routeFromTrip } from "@/components/domain/route-line";
import { ItineraryTimeline } from "@/components/domain/itinerary";
import { DeckMap, type DeckCabin } from "@/components/domain/deck-map";
import * as db from "@/mock/data";
import { groupStatement, segmentsOf, tripSummary, portName, ship } from "@/lib/derive";
import { segmentTimeErrors } from "@/lib/rules";
import { dateRange, nights } from "@/lib/format";
import { cn } from "@/lib/cn";

const sections = [
  ["brand", "Brand"], ["color", "Color"], ["type", "Type"], ["buttons", "Buttons"], ["forms", "Form controls"],
  ["overlays", "Overlays"], ["data", "Tables and figures"], ["states", "States"], ["route", "Route line"],
  ["itinerary", "Itinerary"], ["deck", "Deck map"], ["beds", "Bed meter"],
] as const;

export function DesignSystemPage() {
  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-(--z-sticky-nav) flex h-14 items-center gap-6 border-b border-rule bg-surface px-8">
        <Logo size="sm" />
        <Separator vertical className="h-6" />
        <span className="text-base text-ink-2">Design system</span>
        <span className="ml-auto text-sm text-muted">Living style guide, sample data</span>
      </header>
      <div className="mx-auto flex max-w-app gap-12 px-8">
        <nav aria-label="Sections" className="sticky top-14 h-dvh max-h-screen w-48 shrink-0 overflow-y-auto py-8">
          <ul className="flex list-none flex-col gap-0.5 p-0">
            {sections.map(([id, label]) => (
              <li key={id}><a href={`#/design-system`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }} className="flex h-8 items-center rounded-sm px-3 text-base text-ink-2 transition-colors duration-(--dur-short) hover:bg-paper-2 hover:text-ink">{label}</a></li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 flex-1 py-8 pb-32">
          <h1 className="text-2xl font-medium text-ink">Components and patterns</h1>
          <p className="mt-2 max-w-prose text-base text-ink-2">Every control drawn in its states, using tokens only. Values come from <code className="font-mono text-sm">design.md</code>; data is provisional until the Part 1 sample set is loaded.</p>
          <BrandSection />
          <ColorSection />
          <TypeSection />
          <ButtonSection />
          <FormSection />
          <OverlaySection />
          <DataSection />
          <StateSection />
          <RouteSection />
          <ItinerarySection />
          <DeckSection />
          <BedSection />
        </main>
      </div>
    </div>
  );
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-rule pt-10 mt-12">
      <h2 className="text-lg font-medium text-ink">{title}</h2>
      {intro ? <p className="mt-1 max-w-prose text-base text-ink-2">{intro}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}
const Panel = ({ className, children, label }: { className?: string; children: React.ReactNode; label?: string }) => (
  <div className={cn("rounded-md border border-rule bg-surface p-6", className)}>
    {label ? <p className="mb-4 text-sm text-muted">{label}</p> : null}
    {children}
  </div>
);

function BrandSection() {
  return (
    <Section id="brand" title="Brand" intro="The Cradle mark with the Castoro wordmark. Use the component in the app; outlined SVG files live in brand/logo.">
      <div className="grid grid-cols-3 gap-4">
        <Panel className="flex h-32 items-center justify-center"><Logo size="lg" /></Panel>
        <div className="flex h-32 items-center justify-center rounded-md bg-navy-900"><Logo size="lg" variant="brass" /></div>
        <Panel className="flex h-32 items-center justify-center gap-6">
          <Logo size="sm" /><Mark className="size-8 text-navy-900" /><Mark className="size-5 text-navy-900" />
        </Panel>
      </div>
    </Section>
  );
}

const swatches: [string, string][] = [
  ["paper", "bg-paper"], ["paper-2", "bg-paper-2"], ["paper-3", "bg-paper-3"], ["surface", "bg-surface"], ["harbor", "bg-harbor"],
  ["ink", "bg-ink"], ["ink-2", "bg-ink-2"], ["muted", "bg-muted"], ["navy-900", "bg-navy-900"], ["navy-700", "bg-navy-700"],
  ["brass", "bg-brass"], ["sea", "bg-sea"], ["success", "bg-success"], ["warning", "bg-warning"], ["danger", "bg-danger"],
  ["loc-forward", "bg-loc-forward"], ["loc-after", "bg-loc-after"], ["loc-left", "bg-loc-left"], ["loc-right", "bg-loc-right"],
];
function ColorSection() {
  return (
    <Section id="color" title="Color" intro="Neutrals for the staff app, navy for actions, sea for selection and focus. Brass appears only on landing and portal surfaces.">
      <div className="grid grid-cols-10 gap-3">
        {swatches.map(([name, cls]) => (
          <div key={name}>
            <div className={cn("h-14 rounded-sm border border-rule", cls)} />
            <p className="mt-1.5 text-xs text-ink-2">{name}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

const sizeCls = { "2xl": "text-2xl", xl: "text-xl", lg: "text-lg", md: "text-md", base: "text-base", sm: "text-sm", xs: "text-xs" } as const;
function TypeSection() {
  return (
    <Section id="type" title="Type" intro="Castoro for landing and portal headlines, Hanken Grotesk for everything else, JetBrains Mono for cabin numbers and IDs.">
      <div className="grid grid-cols-2 items-start gap-4">
        <div className="rounded-md bg-navy-900 p-8 text-harbor">
          <p className="font-display text-h2">Eight nights, Miami to Cozumel and back</p>
          <p className="mt-3 text-lead text-mist">Six port calls on one ship. Book through a CARE agent.</p>
        </div>
        <Panel>
          <dl className="grid grid-cols-4 items-baseline gap-x-6 gap-y-3 [&>dd]:col-span-3">
            {([["2xl", "Total due $1,795.00"], ["xl", "4 of 36 cabins"], ["lg", "Caribbean Loop"], ["md", "Cabins and guests"], ["base", "Body text and table cells"], ["sm", "Helper and secondary text"], ["xs", "Meta and counts"]] as const).map(([k, v]) => (
              <React.Fragment key={k}><dt className="font-mono text-xs text-muted">text-{k}</dt><dd className={cn(sizeCls[k], "text-ink", (k === "2xl" || k === "xl") && "font-medium tabular-nums")}>{v}</dd></React.Fragment>
            ))}
            <dt className="font-mono text-xs text-muted">mono</dt><dd className="font-mono text-sm text-ink">Cabin 9008, booking BK-00417</dd>
          </dl>
        </Panel>
      </div>
    </Section>
  );
}

function ButtonSection() {
  const [loading, setLoading] = React.useState(false);
  return (
    <Section id="buttons" title="Buttons" intro="One filled primary per view. Secondary is outlined, ghost is text only. Danger stays outlined until a confirm dialog.">
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary"><Plus aria-hidden />New booking</Button>
          <Button variant="secondary"><UserPlus aria-hidden />Add guest</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="danger"><Trash2 aria-hidden />Cancel booking</Button>
          <Button variant="link">Open trip</Button>
          <Button variant="primary" loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1600); }}>{loading ? "Saving" : "Save, then load"}</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="w-20 text-sm text-muted">Disabled</span>
          <Button variant="primary" disabled>Book cabin</Button>
          <Button variant="secondary" disabled>Add guest</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" variant="secondary">Small, 32</Button>
          <Button size="md" variant="secondary">Default, 36</Button>
          <Button size="lg" variant="secondary">Large, 40</Button>
          <Tooltip content="More actions"><Button size="icon" variant="ghost" aria-label="More actions"><MoreHorizontal aria-hidden /></Button></Tooltip>
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-md bg-navy-900 p-6">
          <Button size="xl" variant="brass">Talk to a booking agent</Button>
          <Button size="xl" variant="on-navy">See itineraries<ArrowRight aria-hidden /></Button>
          <span className="text-sm text-mist">Landing and portal, 48 px</span>
        </div>
      </Panel>
    </Section>
  );
}

function FormSection() {
  const [email, setEmail] = React.useState("anika.patel@example");
  const err = email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? "Enter an email like name@example.com." : undefined;
  const [submitted, setSubmitted] = React.useState(false);
  return (
    <Section id="forms" title="Form controls" intro="Label above, helper line reserved so errors never shift the layout. Validation runs on blur, then on every change.">
      <div className="grid grid-cols-2 gap-4">
        <Panel>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <Field id="f-first" label="First name"><Input defaultValue="Anika" autoComplete="off" /></Field>
            <Field id="f-last" label="Last name"><Input defaultValue="Patel" autoComplete="off" /></Field>
            <Field id="f-email" label="Email" helper="Also the passenger’s portal username" error={err}>
              <Input type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field id="f-phone" label="Phone"><Input type="tel" inputMode="tel" defaultValue="+1 (305) 555-0101" /></Field>
            <Field id="f-price" label="Price per night"><InputAddon before="$" after="per night" defaultValue="289.00" inputMode="decimal" /></Field>
            <Field id="f-state" label="State" optional><Input placeholder="FL" /></Field>
            <Field id="f-nat" label="Nationality">
              <Select defaultValue="American">
                <SelectTrigger id="f-nat"><SelectValue placeholder="Choose" /></SelectTrigger>
                <SelectContent>{["American", "Canadian", "German", "Mexican", "Nigerian", "Swedish"].map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="f-dis" label="Ship" helper="Locked while the trip has bookings"><Input disabled defaultValue="CARE Meridian" /></Field>
            <Field id="f-notes" label="Notes" optional className="col-span-2"><Textarea placeholder="Anything the next agent should know" /></Field>
          </div>
        </Panel>
        <div className="flex flex-col gap-4">
          <Panel label="Choices">
            <ChoiceRow control={<Checkbox defaultChecked />} hint="Group lead receives the statement">Mark as group lead</ChoiceRow>
            <ChoiceRow control={<Checkbox checked="indeterminate" />}>Select all guests (2 of 4)</ChoiceRow>
            <ChoiceRow control={<Checkbox disabled />} hint="Under 21 on 14 Mar 2027" disabled>Unlimited bar</ChoiceRow>
            <Separator className="my-2" />
            <RadioGroup defaultValue="CREDIT" aria-label="Payment method" className="grid-cols-4">
              {["CASH", "CREDIT", "DEBIT", "WALLET"].map((m) => (
                <label key={m} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-base"><Radio value={m} />{m[0] + m.slice(1).toLowerCase()}</label>
              ))}
            </RadioGroup>
            <Separator className="my-2" />
            <label className="flex min-h-11 items-center justify-between text-base">Show cancelled bookings <Switch /></label>
          </Panel>
          <Panel label="Error summary after a failed submit">
            <Button variant="primary" onClick={() => setSubmitted(true)}>Save passenger</Button>
            <div className="mt-4">
              <ErrorSummary errors={submitted ? [{ fieldId: "f-email", message: "Enter an email like name@example.com." }, { fieldId: "f-phone", message: "This phone number is already on file for Rohan Patel." }] : []} />
            </div>
          </Panel>
        </div>
      </div>
    </Section>
  );
}

function OverlaySection() {
  return (
    <Section id="overlays" title="Overlays" intro="Drawers for forms and details, dialogs only for confirmations. Toasts only for failures and effects the page cannot show.">
      <Panel className="flex flex-wrap items-center gap-3">
        <Sheet>
          <SheetTrigger asChild><Button variant="secondary"><Pencil aria-hidden />Edit port (drawer)</Button></SheetTrigger>
          <SheetContent>
            <SheetHeader><SheetTitle>Edit port</SheetTitle><SheetDescription>PortMiami, Miami, USA</SheetDescription></SheetHeader>
            <SheetBody>
              <Field id="s-name" label="Port name"><Input defaultValue="PortMiami" /></Field>
              <Field id="s-air" label="Nearest airport"><Input defaultValue="Miami International (MIA)" /></Field>
              <Field id="s-park" label="Parking spots"><Input inputMode="numeric" defaultValue="3200" className="tabular-nums" /></Field>
            </SheetBody>
            <SheetFooter><SheetClose asChild><Button variant="ghost">Cancel</Button></SheetClose><Button variant="primary">Save port</Button></SheetFooter>
          </SheetContent>
        </Sheet>
        <Dialog>
          <DialogTrigger asChild><Button variant="danger"><Trash2 aria-hidden />Cancel group (dialog)</Button></DialogTrigger>
          <DialogContent>
            <DialogTitle>Cancel Okafor and friends?</DialogTitle>
            <DialogDescription>Cabins 8003 and 7004 go back on sale. $1,500.00 paid so far will show as a refund due on the statement.</DialogDescription>
            <div className="mt-4"><Field id="d-reason" label="Reason"><Textarea placeholder="For example, travel dates changed" /></Field></div>
            <DialogFooter><DialogClose asChild><Button variant="ghost">Keep group</Button></DialogClose><Button variant="danger-solid">Cancel group</Button></DialogFooter>
          </DialogContent>
        </Dialog>
        <Popover>
          <PopoverTrigger asChild><Button variant="secondary">Popover</Button></PopoverTrigger>
          <PopoverContent><p className="font-medium text-ink">Cabin 9008</p><p className="mt-1 text-sm text-ink-2">Family Balcony, deck 9, left side. 4 beds for guests aged 5 or over.</p></PopoverContent>
        </Popover>
        <Menu>
          <MenuTrigger asChild><Button variant="secondary">Row menu<MoreHorizontal aria-hidden /></Button></MenuTrigger>
          <MenuContent>
            <MenuItem><Pencil />Edit</MenuItem><MenuItem><Copy />Duplicate trip</MenuItem><MenuSeparator /><MenuItem tone="danger"><Trash2 />Cancel trip</MenuItem>
          </MenuContent>
        </Menu>
        <Tooltip content="Under 21 on 14 Mar 2027"><Button variant="secondary">Tooltip, 800 ms</Button></Tooltip>
        <Button variant="secondary" onClick={() => toast.error("Payment not recorded", { description: "The card was declined. Try another method.", action: { label: "Retry", onClick: () => {} }, duration: Infinity })}>Error toast</Button>
        <span className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted">Search <Kbd>⌘</Kbd><Kbd>K</Kbd></span>
      </Panel>
    </Section>
  );
}

function DataSection() {
  const groups = db.guestGroups.filter((g) => g.tripId === 1);
  const [sort, setSort] = React.useState<"asc" | "desc">("desc");
  const [sel, setSel] = React.useState<number | null>(2);
  const rows = groups.map((g) => ({ g, s: groupStatement(g.groupId), members: db.groupMembers.filter((m) => m.groupId === g.groupId).length }))
    .sort((a, b) => (sort === "asc" ? a.s.balance - b.s.balance : b.s.balance - a.s.balance));
  const [paid, setPaid] = React.useState(1500);
  return (
    <Section id="data" title="Tables and figures" intro="Tables before cards. Hairlines only, numbers right-aligned in tabular figures, cancelled rows stay visible and struck through.">
      <StatRow className="mb-4">
        <Stat label="Cabins booked" value="7 of 144" compare="5% of Caribbean Loop" />
        <Stat label="Guests sailing" value={<Count value={14} />} compare="Across 4 active groups" />
        <Stat label="Outstanding" value={<Money value={rows.reduce((a, r) => a + Math.max(0, r.s.balance), 0)} />} compare="2 groups with a balance" />
        <Stat label="Departs" value="14 Mar 2027" compare="97 days from today" />
      </StatRow>
      <div className="overflow-hidden rounded-md border border-rule bg-surface">
        <Table>
          <THead><tr><Th>Group</Th><Th>Status</Th><Th align="right">Guests</Th><Th align="right">Charges</Th><Th align="right">Paid</Th><SortTh align="right" dir={sort} onSort={() => setSort(sort === "asc" ? "desc" : "asc")}>Balance</SortTh></tr></THead>
          <TBody>
            {rows.map(({ g, s, members }) => (
              <Tr key={g.groupId} selected={sel === g.groupId} muted={g.status === "CANCELLED"} onClick={() => setSel(g.groupId)} className="cursor-pointer">
                <Td className="font-medium">{g.groupName}</Td>
                <Td className="keep">{g.status === "CANCELLED" ? <Tag tone="danger">Cancelled</Tag> : s.balance > 0 ? <Tag tone="warning">Balance due</Tag> : <Tag tone="success">Paid</Tag>}</Td>
                <Td align="right">{members}</Td>
                <Td align="right"><Money value={s.charges} /></Td>
                <Td align="right"><Money value={s.paid} /></Td>
                <Td align="right" className="font-medium"><Money value={s.balance} /></Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-4">
        <Panel label="Tags">
          <div className="flex flex-wrap gap-2"><Tag>Draft</Tag><Tag tone="info">On sale</Tag><Tag tone="success">Paid</Tag><Tag tone="warning">Balance due</Tag><Tag tone="danger">Cancelled</Tag><Tag tone="navy">Locked</Tag></div>
        </Panel>
        <Panel label="Money tweens when it changes">
          <p className="text-2xl font-medium text-ink"><Money value={3295 - paid} tween /></p>
          <p className="text-sm text-muted">Balance after <Money value={paid} /> paid</p>
          <div className="mt-3 flex gap-2"><Button size="sm" onClick={() => setPaid((p) => Math.min(3295, p + 500))}>Record $500.00</Button><Button size="sm" variant="ghost" onClick={() => setPaid(1500)}>Reset</Button></div>
        </Panel>
        <Panel label="Tabs">
          <Tabs defaultValue="members">
            <TabsList><TabsTrigger value="members">Members</TabsTrigger><TabsTrigger value="cabins">Cabins</TabsTrigger><TabsTrigger value="pay">Payments</TabsTrigger></TabsList>
            <TabsContent value="members" className="pt-3 text-sm text-ink-2">3 members, 1 lead</TabsContent>
            <TabsContent value="cabins" className="pt-3 text-sm text-ink-2">2 cabins booked</TabsContent>
            <TabsContent value="pay" className="pt-3 text-sm text-ink-2">1 payment</TabsContent>
          </Tabs>
        </Panel>
      </div>
    </Section>
  );
}

function StateSection() {
  return (
    <Section id="states" title="States" intro="Every region that loads data draws four states: loading, empty, error and full.">
      <div className="grid grid-cols-2 gap-4">
        <Panel label="Loading"><LoadingRows rows={4} /></Panel>
        <Panel label="Empty"><EmptyState title="No passengers match 305 555 0199" body="Check the number, or create a new passenger. Email and phone must be unique, so returning guests are never duplicated." action={<Button variant="primary" size="sm"><UserPlus aria-hidden />Create passenger</Button>} /></Panel>
        <Panel label="Error"><ErrorState body="The trip list could not be reached. Your changes are safe." onRetry={() => toast.error("Still offline", { description: "Try again in a moment." })} /></Panel>
        <Panel label="Locked structure"><LockedBanner shipName="CARE Meridian" tripName="Caribbean Loop" onOpenTrip={() => {}} /></Panel>
      </div>
    </Section>
  );
}

function RouteSection() {
  const t = tripSummary(1);
  return (
    <Section id="route" title="Route line" intro="The signature. Ports sit at positions proportional to time, so days at sea read as distance. Draws in once when it scrolls into view.">
      <div className="flex flex-col gap-4">
        <div className="rounded-lg bg-navy-900 px-10 pt-10 pb-6">
          <p className="font-display text-h2 text-harbor">Caribbean Loop</p>
          <p className="mt-1 text-body text-mist">{dateRange(t.startDate, t.endDate)}, {nights(t.nights)}, round trip from {portName(t.startPortId)}</p>
          <RouteLine stops={routeFromTrip(1)} variant="hero" tone="navy" className="mt-6" />
        </div>
        <Panel label="Card size, on a trip card or portal header">
          <RouteLine stops={routeFromTrip(3)} variant="card" />
        </Panel>
        <Panel label="Inline size, in a table cell">
          <div className="overflow-hidden rounded-md border border-rule">
            <Table>
              <THead><tr><Th>Trip</Th><Th>Ship</Th><Th className="w-80">Route</Th><Th align="right">Nights</Th></tr></THead>
              <TBody>{db.trips.map((tr) => (
                <Tr key={tr.tripId}><Td className="font-medium">{tr.tripName}</Td><Td>{ship(tr.shipId).shipName}</Td><Td><RouteLine stops={routeFromTrip(tr.tripId)} variant="inline" draw={false} /></Td><Td align="right">{tripSummary(tr.tripId).nights}</Td></Tr>
              ))}</TBody>
            </Table>
          </div>
        </Panel>
      </div>
    </Section>
  );
}

function ItinerarySection() {
  const broken = segmentsOf(2).map((s) => (s.segmentSequence === 3 ? { ...s, departureDatetime: "2027-04-08T06:00" } : s));
  return (
    <Section id="itinerary" title="Itinerary" intro="Ordered port calls. Start port, end port and nights are always derived from these rows, never typed in.">
      <div className="grid grid-cols-2 gap-4">
        <Panel label="Caribbean Loop"><ItineraryTimeline segments={segmentsOf(1)} /></Panel>
        <Panel label="With a time error (departure before arrival)"><ItineraryTimeline segments={broken} errors={segmentTimeErrors(broken)} /></Panel>
      </div>
    </Section>
  );
}

function DeckSection() {
  const deck = 9;
  const booked = new Map(db.stateroomBookings.filter((b) => b.tripId === 1 && b.status === "ACTIVE").map((b) => [b.stateroomId, b.groupId]));
  const prices = new Map(db.tripStaterooms.filter((p) => p.tripId === 1).map((p) => [p.stateroomId, p]));
  const unpricedDemo = new Set(["9035", "9036"]);
  const [picked, setPicked] = React.useState<Set<number>>(new Set());
  const cabins: DeckCabin[] = db.staterooms.filter((s) => s.shipId === 1 && s.deckNumber === deck).map((room) => {
    const p = prices.get(room.stateroomId);
    const g = booked.get(room.stateroomId);
    const status = unpricedDemo.has(room.cabinNumber) ? "unpriced" : g ? "booked" : picked.has(room.stateroomId) ? "selected" : "available";
    return { room, status, price: unpricedDemo.has(room.cabinNumber) ? undefined : p?.pricePerNightUsd, extra: p?.extraPricePerPaxNight,
      note: g ? `Booked by ${db.guestGroups.find((x) => x.groupId === g)!.groupName}` : undefined };
  });
  const total = [...picked].reduce((a, id) => a + (prices.get(id)?.pricePerNightUsd ?? 0) * 8, 0);
  return (
    <Section id="deck" title="Deck map" intro="Click or press Space to add cabins. Arrow keys move between cabins, Home and End jump to the ends. Hover or focus shows the details.">
      <Panel>
        <DeckMap
          cabins={cabins}
          onToggle={(id) => setPicked((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; })}
          title={<div className="flex items-baseline justify-between"><p className="text-md font-medium text-ink">Deck 9, CARE Meridian, Caribbean Loop</p><p className="text-base text-ink-2">{picked.size} selected, <Money value={total} tween className="font-medium text-ink" /> for 8 nights</p></div>}
        />
      </Panel>
    </Section>
  );
}

function BedSection() {
  return (
    <Section id="beds" title="Bed meter" intro="Guests aged 5 and over against the cabin type’s beds. Children under 5 do not take a bed.">
      <div className="grid grid-cols-3 gap-4">
        <Panel label="Family Balcony, 9008"><BedMeter beds={4} used={3} underFive={1} /></Panel>
        <Panel label="Inside, 8003"><BedMeter beds={2} used={2} /></Panel>
        <Panel label="Studio, 7004, one guest too many"><BedMeter beds={1} used={2} /><p className="mt-3 text-sm text-danger">This cabin sleeps 1 guest aged 5 or over. Move one guest to another cabin or book a larger cabin.</p></Panel>
      </div>
      <div className="mt-6 flex items-center gap-2 text-sm text-muted"><Search className="size-4" aria-hidden />Each screen in the app uses these patterns. Open any of them from the staff app or the portal.</div>
    </Section>
  );
}
