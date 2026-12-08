// Ships list and ship builder (Phase 6, admin). A ship’s structure (cabins, entertainment units, restaurants)
// is editable until any trip references it; then it locks (handoff rule 5). New ships start from the default layout.
import * as React from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { ArrowRight, Lock, Plus, Trash2, Unlock } from "lucide-react";
import * as db from "@/mock/data";
import type { Location, Restaurant, RestaurantCategory, Stateroom } from "@/mock/types";
import { mutate, nextId, removeWhere, useDb } from "@/mock/store";
import { withUndo } from "@/components/ui/undo";
import { isShipLocked, shipLockedBy } from "@/lib/rules";
import { defaultCabins, defaultRestaurants, defaultUnits } from "@/lib/defaults";
import { stateroomType } from "@/lib/derive";
import { money, time, titleCase } from "@/lib/format";
import { PageHeader } from "@/components/domain/page-header";
import { KeyValues, TableFrame, RowAction } from "@/components/domain/table-tools";
import { EmptyState, LockedBanner } from "@/components/domain/states";
import { DeckMap, type DeckCabin } from "@/components/domain/deck-map";
import { NotFoundPage } from "@/pages/system/StatusPages";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Checkbox, ChoiceRow, Switch } from "@/components/ui/choice";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { Tag } from "@/components/ui/misc";
import { cn } from "@/lib/cn";

// ================= Ships list =================
export function ShipsPage() {
  useDb();
  const nav = useNavigate();
  const [creating, setCreating] = React.useState(false);
  const [name, setName] = React.useState("");
  const [useDefault, setUseDefault] = React.useState(true);
  const [tried, setTried] = React.useState(false);
  const taken = db.ships.some((s) => s.shipName.toLowerCase() === name.trim().toLowerCase());
  const err = !name.trim() ? "Enter a ship name." : taken ? "Another ship already has this name." : undefined;

  function create() {
    setTried(true);
    if (err) return;
    const shipId = nextId(db.ships, "shipId");
    mutate(() => {
      db.ships.push({ shipId, shipName: name.trim() });
      if (useDefault) { db.staterooms.push(...defaultCabins(shipId)); db.entertainmentUnits.push(...defaultUnits(shipId)); db.restaurants.push(...defaultRestaurants(shipId)); }
    });
    setCreating(false); setName(""); setTried(false);
    nav(`/staff/ships/${shipId}`);
  }

  return (
    <div>
      <PageHeader title="Ships" context="Each ship’s cabins, entertainment and restaurants. Structure locks once a trip is scheduled on the ship." actions={<Button variant="primary" onClick={() => setCreating(true)}><Plus aria-hidden />New ship</Button>} />
      {db.ships.length === 0 ? <EmptyState title="No ships yet" body="Create a ship from the default layout, then adjust its cabins, entertainment and restaurants." action={<Button size="sm" variant="primary" onClick={() => setCreating(true)}>New ship</Button>} /> : (
      <TableFrame>
        <Table>
          <THead><tr><Th>Ship</Th><Th align="right">Cabins</Th><Th align="right">Decks</Th><Th align="right">Entertainment units</Th><Th align="right">Restaurants</Th><Th>Structure</Th><Th><span className="sr-only">Actions</span></Th></tr></THead>
          <TBody>
            {db.ships.map((s) => {
              const rooms = db.staterooms.filter((r) => r.shipId === s.shipId);
              const by = shipLockedBy(s.shipId);
              return (
                <Tr key={s.shipId} className="cursor-pointer" onClick={() => nav(`/staff/ships/${s.shipId}`)}>
                  <Td><RowAction to={`/staff/ships/${s.shipId}`}>{s.shipName}</RowAction></Td>
                  <Td align="right">{rooms.length}</Td>
                  <Td align="right">{new Set(rooms.map((r) => r.deckNumber)).size}</Td>
                  <Td align="right">{db.entertainmentUnits.filter((u) => u.shipId === s.shipId).length}</Td>
                  <Td align="right">{db.restaurants.filter((r) => r.shipId === s.shipId).length}</Td>
                  <Td>{by.length ? <><span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-ink-2" title={by.map((t) => t.tripName).join(", ")}><Lock className="size-3.5" aria-hidden />Locked by {by.length === 1 ? by[0].tripName : `${by.length} trips`}</span></> : <span className="inline-flex items-center gap-1.5 text-sm text-success"><Unlock className="size-3.5" aria-hidden />Editable</span>}</Td>
                  <Td align="right"><Button asChild size="sm" variant="ghost"><Link to={`/staff/ships/${s.shipId}`} onClick={(e) => e.stopPropagation()}>{by.length ? "View" : "Edit"}<ArrowRight aria-hidden /></Link></Button></Td>
                </Tr>
              );
            })}
          </TBody>
        </Table>
      </TableFrame>
      )}

      <Dialog open={creating} onOpenChange={(o) => { setCreating(o); if (!o) setTried(false); }}>
        <DialogContent>
          <DialogTitle>New ship</DialogTitle>
          <DialogDescription>You can change its layout until its first trip is scheduled.</DialogDescription>
          <form className="mt-5" noValidate onSubmit={(e) => { e.preventDefault(); create(); }}>
            <Field id="ship-name" label="Ship name" error={tried || (name && taken) ? err : undefined}><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="CARE Solstice" autoFocus /></Field>
            <ChoiceRow control={<Checkbox checked={useDefault} onCheckedChange={(v) => setUseDefault(v === true)} />} hint="144 cabins on decks 7 to 10, 10 entertainment units, 9 restaurants">Start from the default layout</ChoiceRow>
            <DialogFooter><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><Button type="submit" variant="primary">Create ship</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ================= Ship builder =================
export function ShipBuilderPage() {
  useDb();
  const { shipId } = useParams();
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const ship = db.ships.find((s) => s.shipId === Number(shipId));
  if (!ship) return <NotFoundPage />;
  const locked = isShipLocked(ship.shipId);
  const by = shipLockedBy(ship.shipId);
  const tab = params.get("tab") ?? "cabins";
  const rooms = db.staterooms.filter((r) => r.shipId === ship.shipId);
  return (
    <div>
      <PageHeader
        title={ship.shipName}
        context={<span className="inline-flex items-center gap-2">{locked ? <Tag tone="navy">Locked</Tag> : <Tag tone="success">Editable</Tag>}<span>{rooms.length} cabins on {new Set(rooms.map((r) => r.deckNumber)).size} decks</span></span>}
        actions={<Button asChild variant="ghost"><Link to="/staff/ships">All ships</Link></Button>}
      />
      {locked ? <div className="mb-6"><LockedBanner shipName={ship.shipName} tripName={by[0].tripName} more={by.length - 1} onOpenTrip={() => nav(`/staff/trips/${by[0].tripId}`)} /></div> : null}
      <Tabs value={tab} onValueChange={(v) => setParams({ tab: v }, { replace: true })}>
        <TabsList>
          <TabsTrigger value="cabins">Cabins <span className="text-sm text-muted tabular-nums">{rooms.length}</span></TabsTrigger>
          <TabsTrigger value="entertainment">Entertainment units <span className="text-sm text-muted tabular-nums">{db.entertainmentUnits.filter((u) => u.shipId === ship.shipId).length}</span></TabsTrigger>
          <TabsTrigger value="restaurants">Restaurants <span className="text-sm text-muted tabular-nums">{db.restaurants.filter((r) => r.shipId === ship.shipId).length}</span></TabsTrigger>
        </TabsList>
        <TabsContent value="cabins"><CabinsTab shipId={ship.shipId} locked={locked} /></TabsContent>
        <TabsContent value="entertainment"><UnitsTab shipId={ship.shipId} locked={locked} /></TabsContent>
        <TabsContent value="restaurants"><RestaurantsTab shipId={ship.shipId} locked={locked} /></TabsContent>
      </Tabs>
    </div>
  );
}

// ---------- Cabins ----------
const LOCS: Location[] = ["FORWARD", "AFTER", "LEFT", "RIGHT"];
function CabinsTab({ shipId, locked }: { shipId: number; locked: boolean }) {
  const rooms = db.staterooms.filter((r) => r.shipId === shipId);
  const decks = [...new Set(rooms.map((r) => r.deckNumber))].sort((a, b) => a - b);
  const [deck, setDeck] = React.useState<number | undefined>(decks[0]);
  const [editing, setEditing] = React.useState<Stateroom | "new" | null>(null);
  const current = deck != null && decks.includes(deck) ? deck : decks[0];
  const onDeck = rooms.filter((r) => r.deckNumber === current);
  const cabins: DeckCabin[] = onDeck.map((room) => ({ room, status: "available", note: locked ? "Read only while the ship is locked" : "Select to edit this cabin" }));

  if (rooms.length === 0) {
    return <EmptyState title="This ship has no cabins yet" body="Add cabins one at a time, or delete the ship and create it again from the default layout." action={!locked ? <Button size="sm" variant="primary" onClick={() => setEditing("new")}><Plus aria-hidden />Add cabin</Button> : undefined} />;
  }
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div role="tablist" aria-label="Deck" className="flex gap-1 rounded-sm bg-paper-2 p-1">
          {decks.map((d) => (
            <button key={d} type="button" role="tab" aria-selected={d === current} onClick={() => setDeck(d)}
              className={cn("h-8 rounded-xs px-3 text-base transition-colors duration-(--dur-short)", d === current ? "bg-surface font-medium text-ink shadow-card" : "text-ink-2 hover:text-ink")}>
              Deck {d} <span className="text-sm text-muted tabular-nums">{rooms.filter((r) => r.deckNumber === d).length}</span>
            </button>
          ))}
        </div>
        {!locked ? <Button variant="secondary" onClick={() => setEditing("new")}><Plus aria-hidden />Add cabin</Button> : null}
      </div>
      <div className="rounded-md border border-rule bg-surface p-6">
        <DeckMap cabins={cabins} selectable={false} onToggle={locked ? undefined : (id) => setEditing(db.staterooms.find((s) => s.stateroomId === id) ?? null)}
          title={<p className="text-md font-medium text-ink">Deck {current}{!locked ? <span className="ml-2 text-sm font-normal text-muted">Select a cabin to edit it</span> : null}</p>} />
      </div>
      <h2 className="mt-8 mb-3 text-md font-medium text-ink">Deck {current} by type and location</h2>
      <TableFrame>
        <Table>
          <THead><tr><Th>Stateroom type</Th>{LOCS.map((l) => <Th key={l} align="right">{titleCase(l)}</Th>)}<Th align="right">Total</Th></tr></THead>
          <TBody>
            {db.stateroomTypes.filter((t) => onDeck.some((r) => r.stateroomTypeId === t.stateroomTypeId)).map((t) => (
              <Tr key={t.stateroomTypeId}>
                <Td className="font-medium">{t.typeName}</Td>
                {LOCS.map((l) => <Td key={l} align="right">{onDeck.filter((r) => r.stateroomTypeId === t.stateroomTypeId && r.location === l).length || <span className="text-muted">0</span>}</Td>)}
                <Td align="right" className="font-medium">{onDeck.filter((r) => r.stateroomTypeId === t.stateroomTypeId).length}</Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </TableFrame>
      <CabinDrawer shipId={shipId} target={editing} defaultDeck={current ?? 7} onClose={() => setEditing(null)} onDeck={setDeck} />
    </div>
  );
}

function CabinDrawer({ shipId, target, defaultDeck, onClose, onDeck }: { shipId: number; target: Stateroom | "new" | null; defaultDeck: number; onClose: () => void; onDeck: (d: number) => void }) {
  const isNew = target === "new";
  const room = target && target !== "new" ? target : undefined;
  const [f, setF] = React.useState({ cabinNumber: "", deckNumber: "", location: "", typeId: "" });
  const [tried, setTried] = React.useState(false);
  React.useEffect(() => {
    setTried(false);
    setF(room ? { cabinNumber: room.cabinNumber, deckNumber: String(room.deckNumber), location: room.location, typeId: String(room.stateroomTypeId) } : { cabinNumber: "", deckNumber: String(defaultDeck), location: "LEFT", typeId: "" });
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  const dup = db.staterooms.some((s) => s.shipId === shipId && s.cabinNumber === f.cabinNumber.trim() && s.stateroomId !== room?.stateroomId);
  const errs = {
    cabinNumber: !f.cabinNumber.trim() ? "Enter a cabin number." : dup ? "This ship already has a cabin with that number." : f.cabinNumber.trim().length > 10 ? "Use 10 characters or fewer." : undefined,
    deckNumber: !/^\d+$/.test(f.deckNumber) || Number(f.deckNumber) <= 0 ? "Enter a deck number above 0." : undefined,
    typeId: !f.typeId ? "Choose a stateroom type." : undefined,
  };
  const valid = !Object.values(errs).some(Boolean);
  function save() {
    setTried(true); if (!valid) return;
    mutate(() => {
      const v = { cabinNumber: f.cabinNumber.trim(), deckNumber: Number(f.deckNumber), location: f.location as Location, stateroomTypeId: Number(f.typeId) };
      if (room) Object.assign(room, v);
      else db.staterooms.push({ stateroomId: nextId(db.staterooms, "stateroomId"), shipId, ...v });
    });
    onDeck(Number(f.deckNumber)); onClose();
  }
  const t = f.typeId ? stateroomType(Number(f.typeId)) : undefined;
  return (
    <Sheet open={target !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent>
        <SheetHeader><SheetTitle>{isNew ? "Add cabin" : `Cabin ${room?.cabinNumber}`}</SheetTitle><SheetDescription>Cabin numbers are unique within the ship.</SheetDescription></SheetHeader>
        <SheetBody>
          <form id="cabin-form" noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid grid-cols-2 gap-x-4 gap-y-2">
            <Field id="cb-no" label="Cabin number" error={tried || dup ? errs.cabinNumber : undefined}><Input value={f.cabinNumber} onChange={(e) => setF({ ...f, cabinNumber: e.target.value })} className="font-mono" /></Field>
            <Field id="cb-deck" label="Deck" error={tried ? errs.deckNumber : undefined}><Input inputMode="numeric" value={f.deckNumber} onChange={(e) => setF({ ...f, deckNumber: e.target.value })} className="tabular-nums" /></Field>
            <Field id="cb-type" label="Stateroom type" error={tried ? errs.typeId : undefined} className="col-span-2">
              <Select value={f.typeId} onValueChange={(v) => setF({ ...f, typeId: v })}>
                <SelectTrigger id="cb-type"><SelectValue placeholder="Choose a type" /></SelectTrigger>
                <SelectContent>{db.stateroomTypes.map((x) => <SelectItem key={x.stateroomTypeId} value={String(x.stateroomTypeId)}>{x.typeName}, {x.numBeds} beds</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <fieldset className="col-span-2">
              <legend className="mb-1.5 text-sm font-medium text-ink">Location</legend>
              <div className="grid grid-cols-4 gap-2">
                {LOCS.map((l) => (
                  <label key={l} className={cn("flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm border text-base transition-colors duration-(--dur-short)", f.location === l ? "border-navy-700 bg-paper-2 font-medium" : "border-rule-strong hover:bg-paper-2")}>
                    <input type="radio" name="loc" className="sr-only" checked={f.location === l} onChange={() => setF({ ...f, location: l })} />
                    <span className={cn("size-3 rounded-xs", { FORWARD: "bg-loc-forward", AFTER: "bg-loc-after", LEFT: "bg-loc-left", RIGHT: "bg-loc-right" }[l])} aria-hidden />{titleCase(l)}
                  </label>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-muted">Price usually rises forward, after, left, right.</p>
            </fieldset>
          </form>
          {t ? <KeyValues className="mt-6 rounded-md bg-paper-2 p-4" items={[["Size", `${t.sizeSqft} sq ft`], ["Beds, guests 5+", t.numBeds], ["Bathrooms", t.numBathrooms], ["Balconies", t.numBalconies]]} /> : null}
        </SheetBody>
        <SheetFooter className="justify-between">
          {room ? <Button variant="danger" onClick={() => { const id = room.stateroomId; withUndo(`Cabin ${room.cabinNumber} removed`, () => removeWhere(db.staterooms, (s) => s.stateroomId === id)); onClose(); }}><Trash2 aria-hidden />Remove cabin</Button> : <span />}
          <div className="flex gap-2"><SheetClose asChild><Button variant="ghost">Cancel</Button></SheetClose><Button type="submit" form="cabin-form" variant="primary">{isNew ? "Add cabin" : "Save cabin"}</Button></div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// ---------- Entertainment units ----------
function UnitsTab({ shipId, locked }: { shipId: number; locked: boolean }) {
  const units = db.entertainmentUnits.filter((u) => u.shipId === shipId);
  const [entId, setEntId] = React.useState("");
  const [floor, setFloor] = React.useState("");
  const [tried, setTried] = React.useState(false);
  const floorErr = !/^\d+$/.test(floor) || Number(floor) <= 0 ? "Enter a floor above 0." : undefined;
  function add() {
    setTried(true);
    if (!entId || floorErr) return;
    mutate(() => {
      const seq = Math.max(0, ...db.entertainmentUnits.filter((u) => u.shipId === shipId && u.entertainmentId === Number(entId)).map((u) => u.unitSeq)) + 1;
      db.entertainmentUnits.push({ shipId, entertainmentId: Number(entId), unitSeq: seq, floorNumber: Number(floor) });
    });
    setFloor(""); setTried(false);
  }
  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2">
        {units.length === 0 ? <EmptyState title="No entertainment units yet" body="Place activities from the entertainment catalog on this ship’s floors." /> : (
          <TableFrame>
            <Table>
              <THead><tr><Th>Activity</Th><Th align="right">Unit</Th><Th align="right">Floor</Th><Th>Fee and age</Th>{!locked ? <Th className="w-24"><span className="sr-only">Remove</span></Th> : null}</tr></THead>
              <TBody>
                {[...units].sort((a, b) => a.entertainmentId - b.entertainmentId || a.unitSeq - b.unitSeq).map((u) => {
                  const e = db.entertainment.find((x) => x.entertainmentId === u.entertainmentId)!;
                  return (
                    <Tr key={`${u.entertainmentId}-${u.unitSeq}`}>
                      <Td className="font-medium">{e.entertainmentName}</Td>
                      <Td align="right" className="font-mono text-sm">{u.unitSeq}</Td>
                      <Td align="right">
                        {locked ? u.floorNumber : (
                          <input aria-label={`Floor for ${e.entertainmentName} unit ${u.unitSeq}`} inputMode="numeric" defaultValue={u.floorNumber}
                            onBlur={(ev) => { const v = Number(ev.target.value); if (v > 0) mutate(() => { u.floorNumber = v; }); else ev.target.value = String(u.floorNumber); }}
                            className="h-8 w-16 rounded-xs border border-rule-strong bg-surface px-2 text-right tabular-nums focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus" />
                        )}
                      </Td>
                      <Td className="text-sm text-ink-2">{e.feeUsd ? money(e.feeUsd) : "Free"}{e.minAge ? `, ${e.minAge}+` : ""}</Td>
                      {!locked ? <Td align="right"><Button size="sm" variant="ghost" onClick={() => withUndo("Unit removed", () => removeWhere(db.entertainmentUnits, (x) => x.shipId === u.shipId && x.entertainmentId === u.entertainmentId && x.unitSeq === u.unitSeq))}>Remove</Button></Td> : null}
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </TableFrame>
        )}
      </div>
      <aside className="self-start rounded-md border border-rule bg-surface p-5">
        <h2 className="text-md font-medium text-ink">Place a unit</h2>
        {locked ? <p className="mt-2 text-base text-ink-2">Read only while the ship is locked.</p> : (
          <form noValidate onSubmit={(e) => { e.preventDefault(); add(); }} className="mt-4 flex flex-col gap-2">
            <Field id="u-ent" label="Activity" error={tried && !entId ? "Choose an activity." : undefined}>
              <Select value={entId} onValueChange={setEntId}>
                <SelectTrigger id="u-ent"><SelectValue placeholder="Choose" /></SelectTrigger>
                <SelectContent>{db.entertainment.map((e) => <SelectItem key={e.entertainmentId} value={String(e.entertainmentId)}>{e.entertainmentName}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="u-floor" label="Floor" error={tried ? floorErr : undefined}><Input inputMode="numeric" value={floor} onChange={(e) => setFloor(e.target.value)} className="tabular-nums" /></Field>
            <Button type="submit" variant="secondary"><Plus aria-hidden />Add unit</Button>
            <p className="text-sm text-muted">The unit number counts up for each activity, so a second theater becomes unit 2.</p>
          </form>
        )}
      </aside>
    </div>
  );
}

// ---------- Restaurants ----------
const CATS: RestaurantCategory[] = ["BUFFET", "SPECIALTY", "CAFE", "BAR"];
function RestaurantsTab({ shipId, locked }: { shipId: number; locked: boolean }) {
  const venues = db.restaurants.filter((r) => r.shipId === shipId);
  const [editing, setEditing] = React.useState<Restaurant | "new" | null>(null);
  const hours = (r: Restaurant) => (r.openTime === "00:00:00" && r.closeTime === "23:59:59" ? "Open 24 hours" : `${time(r.openTime)} to ${time(r.closeTime)}`);
  return (
    <div>
      {!locked ? <div className="mb-4 flex justify-end"><Button variant="secondary" onClick={() => setEditing("new")}><Plus aria-hidden />Add restaurant</Button></div> : null}
      {venues.length === 0 ? <EmptyState title="No restaurants yet" body="Add the venues guests can eat and drink at on this ship." /> : (
        <TableFrame>
          <Table>
            <THead><tr><Th>Venue</Th><Th>Category</Th><Th>Cuisine</Th><Th align="right">Floor</Th><Th>Hours</Th><Th>Shown to guests as</Th></tr></THead>
            <TBody>
              {venues.map((r) => (
                <Tr key={r.restaurantId} className={cn(!locked && "cursor-pointer")} onClick={() => !locked && setEditing(r)}>
                  <Td>{locked ? <span className="font-medium">{r.restaurantName}</span> : <RowAction onClick={() => setEditing(r)}>{r.restaurantName}</RowAction>}</Td>
                  <Td>{titleCase(r.category)}</Td>
                  <Td>{r.cuisine ?? <span className="text-muted">None</span>}</Td>
                  <Td align="right">{r.floorNumber}</Td>
                  <Td className="tabular-nums">{hours(r)}</Td>
                  <Td className="text-ink-2">{r.servesDesc}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </TableFrame>
      )}
      <RestaurantDrawer shipId={shipId} target={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function RestaurantDrawer({ shipId, target, onClose }: { shipId: number; target: Restaurant | "new" | null; onClose: () => void }) {
  const r = target && target !== "new" ? target : undefined;
  const [f, setF] = React.useState({ name: "", category: "", cuisine: "", floor: "", open: "", close: "", allDay: false, serves: "" });
  const [tried, setTried] = React.useState(false);
  React.useEffect(() => {
    setTried(false);
    setF(r ? { name: r.restaurantName, category: r.category, cuisine: r.cuisine ?? "", floor: String(r.floorNumber), open: r.openTime.slice(0, 5), close: r.closeTime.slice(0, 5), allDay: r.openTime === "00:00:00" && r.closeTime === "23:59:59", serves: r.servesDesc ?? "" }
      : { name: "", category: "", cuisine: "", floor: "", open: "17:00", close: "22:00", allDay: false, serves: "" });
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  const errs = {
    name: !f.name.trim() ? "Enter the venue name." : undefined,
    category: !f.category ? "Choose a category." : undefined,
    cuisine: f.category === "SPECIALTY" && !f.cuisine.trim() ? "Specialty venues need a cuisine." : undefined,
    floor: !/^\d+$/.test(f.floor) || Number(f.floor) <= 0 ? "Enter a floor above 0." : undefined,
    serves: f.serves.length > 80 ? "Keep it to 80 characters." : undefined,
  };
  const valid = !Object.values(errs).some(Boolean);
  function save() {
    setTried(true); if (!valid) return;
    const v: Omit<Restaurant, "restaurantId"> = {
      shipId, restaurantName: f.name.trim(), category: f.category as RestaurantCategory, cuisine: f.category === "SPECIALTY" ? f.cuisine.trim() : undefined, floorNumber: Number(f.floor),
      openTime: f.allDay ? "00:00:00" : `${f.open}:00`, closeTime: f.allDay ? "23:59:59" : `${f.close}:00`, servesDesc: f.serves.trim() || undefined,
    };
    mutate(() => { if (r) Object.assign(r, v); else db.restaurants.push({ restaurantId: nextId(db.restaurants, "restaurantId"), ...v }); });
    onClose();
  }
  return (
    <Sheet open={target !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent>
        <SheetHeader><SheetTitle>{r ? r.restaurantName : "Add restaurant"}</SheetTitle><SheetDescription>Restaurants are not reserved. Specialty dining and bars are opened by packages.</SheetDescription></SheetHeader>
        <SheetBody>
          <form id="rest-form" noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid grid-cols-2 gap-x-4 gap-y-2">
            <Field id="r-name" label="Venue name" className="col-span-2" error={tried ? errs.name : undefined}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
            <Field id="r-cat" label="Category" error={tried ? errs.category : undefined}>
              <Select value={f.category} onValueChange={(v) => setF({ ...f, category: v })}>
                <SelectTrigger id="r-cat"><SelectValue placeholder="Choose" /></SelectTrigger>
                <SelectContent>{CATS.map((c) => <SelectItem key={c} value={c}>{titleCase(c)}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="r-floor" label="Floor" error={tried ? errs.floor : undefined}><Input inputMode="numeric" value={f.floor} onChange={(e) => setF({ ...f, floor: e.target.value })} className="tabular-nums" /></Field>
            <Field id="r-cuisine" label="Cuisine" className="col-span-2" helper={f.category === "SPECIALTY" ? "Italian, Mexican, La-carte, Japanese, Chinese" : "Only specialty venues have a cuisine"} error={tried ? errs.cuisine : undefined}>
              <Input value={f.cuisine} disabled={f.category !== "SPECIALTY"} onChange={(e) => setF({ ...f, cuisine: e.target.value })} />
            </Field>
            <label className="col-span-2 flex min-h-11 items-center justify-between text-base"><span>Open 24 hours</span><Switch checked={f.allDay} onCheckedChange={(v) => setF({ ...f, allDay: v })} /></label>
            <Field id="r-open" label="Opens"><Input type="time" value={f.open} disabled={f.allDay} onChange={(e) => setF({ ...f, open: e.target.value })} className="tabular-nums" /></Field>
            <Field id="r-close" label="Closes" helper="May be after midnight"><Input type="time" value={f.close} disabled={f.allDay} onChange={(e) => setF({ ...f, close: e.target.value })} className="tabular-nums" /></Field>
            <Field id="r-serves" label="Shown to guests as" optional className="col-span-2" helper="Short, like All-day buffet or Poolside bar" error={errs.serves}><Input value={f.serves} onChange={(e) => setF({ ...f, serves: e.target.value })} /></Field>
          </form>
        </SheetBody>
        <SheetFooter className="justify-between">
          {r ? <Button variant="danger" onClick={() => { const id = r.restaurantId; withUndo(`${r.restaurantName} removed`, () => removeWhere(db.restaurants, (x) => x.restaurantId === id)); onClose(); }}><Trash2 aria-hidden />Remove</Button> : <span />}
          <div className="flex gap-2"><SheetClose asChild><Button variant="ghost">Cancel</Button></SheetClose><Button type="submit" form="rest-form" variant="primary">{r ? "Save venue" : "Add venue"}</Button></div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
