// Global catalogs (Phase 6, admin): ports, stateroom types, entertainment, packages.
// One table-page pattern with a drawer form. Validation mirrors the Part 1 CHECK constraints;
// rows used elsewhere cannot be deleted (the drawer says where they are used).
import * as React from "react";
import { useSearchParams } from "react-router";
import { Plus, Trash2 } from "lucide-react";
import * as db from "@/mock/data";
import type { Entertainment, Package, Port, StateroomType } from "@/mock/types";
import { mutate, nextId, removeWhere, useDb } from "@/mock/store";
import { money, titleCase } from "@/lib/format";
import { PageHeader } from "@/components/domain/page-header";
import { SearchBox, TableFrame, Toolbar, useSort } from "@/components/domain/table-tools";
import { EmptyState } from "@/components/domain/states";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, InputAddon } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { SortTh, Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { Tag } from "@/components/ui/misc";

type Val = string;
interface FieldDef { key: string; label: string; kind: "text" | "int" | "decimal" | "money" | "select"; options?: [string, string][]; optional?: boolean; helper?: string; span?: 1 | 2 }
interface ColDef<T> { key: string; label: string; align?: "right"; render: (r: T) => React.ReactNode; sort?: (r: T) => string | number }
interface CatalogConfig<T> {
  title: string; singular: string; context: string; idKey: keyof T;
  rows: () => T[];
  columns: ColDef<T>[];
  fields: FieldDef[];
  toForm: (r?: T) => Record<string, Val>;
  validate: (f: Record<string, Val>, id?: number) => Record<string, string | undefined>;
  fromForm: (f: Record<string, Val>, id: number) => T;
  usedBy: (r: T) => string | null;
  label: (r: T) => string;
  searchText: (r: T) => string;
}

const isInt = (v: string) => /^-?\d+$/.test(v.trim());
const isNum = (v: string) => v.trim() !== "" && !Number.isNaN(Number(v));
const opt = (v: string) => (v.trim() === "" ? undefined : v.trim());

function CatalogPage<T>({ cfg }: { cfg: CatalogConfig<T> }) {
  useDb();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const [editing, setEditing] = React.useState<T | "new" | null>(null);
  const sort = useSort<string>(cfg.columns[0].key);
  const col = (k: string) => cfg.columns.find((c) => c.key === k)!;
  const rows = sort.sort(cfg.rows().filter((r) => !q || cfg.searchText(r).toLowerCase().includes(q.toLowerCase())), (r, k) => (col(k).sort ?? ((x: T) => String(col(k).render(x))))(r));

  return (
    <div>
      <PageHeader title={cfg.title} context={cfg.context} actions={<Button variant="primary" onClick={() => setEditing("new")}><Plus aria-hidden />New {cfg.singular}</Button>} />
      <Toolbar><SearchBox value={q} onChange={(v) => setParams(v ? { q: v } : {}, { replace: true })} placeholder={`Search ${cfg.title.toLowerCase()}`} /></Toolbar>
      {rows.length === 0 ? (
        <EmptyState title={q ? `No ${cfg.title.toLowerCase()} match "${q}"` : `No ${cfg.title.toLowerCase()} yet`} body={q ? "Check the spelling or clear the search." : `Add the first ${cfg.singular} so trips and bookings can use it.`}
          action={q ? <Button size="sm" onClick={() => setParams({}, { replace: true })}>Clear search</Button> : <Button size="sm" variant="primary" onClick={() => setEditing("new")}>New {cfg.singular}</Button>} />
      ) : (
        <TableFrame footer={`${rows.length} of ${cfg.rows().length}`}>
          <Table>
            <THead><tr>{cfg.columns.map((c) => c.sort ? <SortTh key={c.key} align={c.align} dir={sort.dirFor(c.key)} onSort={() => sort.toggle(c.key)}>{c.label}</SortTh> : <Th key={c.key} align={c.align}>{c.label}</Th>)}</tr></THead>
            <TBody>
              {rows.map((r) => (
                <Tr key={String(r[cfg.idKey])} className="cursor-pointer" onClick={() => setEditing(r)} tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") setEditing(r); }}>
                  {cfg.columns.map((c, i) => <Td key={c.key} align={c.align} className={i === 0 ? "font-medium" : undefined}>{c.render(r)}</Td>)}
                </Tr>
              ))}
            </TBody>
          </Table>
        </TableFrame>
      )}
      <CatalogDrawer cfg={cfg} target={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function CatalogDrawer<T>({ cfg, target, onClose }: { cfg: CatalogConfig<T>; target: T | "new" | null; onClose: () => void }) {
  const isNew = target === "new";
  const row = target && target !== "new" ? target : undefined;
  const id = row ? Number(row[cfg.idKey]) : undefined;
  const [form, setForm] = React.useState<Record<string, Val>>({});
  const [tried, setTried] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  React.useEffect(() => { setForm(cfg.toForm(row)); setTried(false); }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  const errs = cfg.validate(form, id);
  const valid = Object.values(errs).every((e) => !e);
  const usedBy = row ? cfg.usedBy(row) : null;
  const set = (k: string) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  function save() {
    setTried(true);
    if (!valid) return;
    mutate(() => {
      const list = cfg.rows();
      if (isNew) list.push(cfg.fromForm(form, nextId(list, cfg.idKey)));
      else if (row) Object.assign(row as object, cfg.fromForm(form, id!));
    });
    onClose();
  }

  return (
    <Sheet open={target !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{isNew ? `New ${cfg.singular}` : row ? cfg.label(row) : ""}</SheetTitle>
          <SheetDescription>{isNew ? `Added to the global catalog. Every ship and trip can use it.` : usedBy ? `In use: ${usedBy}` : "Not used by any ship, trip or booking yet."}</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <form id="cat-form" noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid grid-cols-2 gap-x-4 gap-y-2">
            {cfg.fields.map((f) => {
              const err = tried ? errs[f.key] : undefined;
              const fid = `cat-${f.key}`;
              const control = f.kind === "select" ? (
                <Select value={form[f.key] ?? ""} onValueChange={set(f.key)}>
                  <SelectTrigger id={fid}><SelectValue placeholder="Choose" /></SelectTrigger>
                  <SelectContent>{f.options!.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                </Select>
              ) : f.kind === "money" ? (
                <InputAddon before="$" inputMode="decimal" value={form[f.key] ?? ""} onChange={(e) => set(f.key)(e.target.value)} />
              ) : (
                <Input inputMode={f.kind === "text" ? undefined : f.kind === "int" ? "numeric" : "decimal"} value={form[f.key] ?? ""} onChange={(e) => set(f.key)(e.target.value)} className={f.kind !== "text" ? "tabular-nums" : undefined} autoComplete="off" />
              );
              return <Field key={f.key} id={fid} label={f.label} optional={f.optional} helper={f.helper} error={err} className={f.span === 1 ? "col-span-1" : "col-span-2"}>{control}</Field>;
            })}
          </form>
        </SheetBody>
        <SheetFooter className="justify-between">
          {row ? (
            <Button variant="danger" disabled={!!usedBy} title={usedBy ? `Used by ${usedBy}` : undefined} onClick={() => setConfirmDelete(true)}><Trash2 aria-hidden />Delete</Button>
          ) : <span />}
          <div className="flex gap-2">
            <SheetClose asChild><Button variant="ghost">Cancel</Button></SheetClose>
            <Button type="submit" form="cat-form" variant="primary">{isNew ? `Add ${cfg.singular}` : "Save changes"}</Button>
          </div>
        </SheetFooter>
      </SheetContent>
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogTitle>Delete {row ? cfg.label(row) : ""}?</DialogTitle>
          <DialogDescription>Nothing uses it yet, so nothing else changes. This cannot be undone.</DialogDescription>
          <DialogFooter><DialogClose asChild><Button variant="ghost">Keep it</Button></DialogClose>
            <Button variant="danger-solid" onClick={() => { mutate(() => removeWhere(cfg.rows(), (r) => r === row)); setConfirmDelete(false); onClose(); }}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Sheet>
  );
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

// ---------------- Ports ----------------
const portsCfg: CatalogConfig<Port> = {
  title: "Ports", singular: "port", context: "Places trips can call at. Used by itineraries.", idKey: "portId",
  rows: () => db.ports,
  columns: [
    { key: "name", label: "Port", render: (p) => p.portName, sort: (p) => p.portName },
    { key: "city", label: "City", render: (p) => p.city, sort: (p) => p.city },
    { key: "country", label: "Country", render: (p) => p.country, sort: (p) => p.country },
    { key: "airport", label: "Nearest airport", render: (p) => p.nearestAirportName },
    { key: "parking", label: "Parking", align: "right", render: (p) => p.numParkingSpots.toLocaleString("en-US"), sort: (p) => p.numParkingSpots },
    { key: "used", label: "Used by", render: (p) => { const n = new Set(db.tripSegments.filter((s) => s.portId === p.portId).map((s) => s.tripId)).size; return n ? plural(n, "trip") : <span className="text-muted">Unused</span>; } },
  ],
  fields: [
    { key: "portName", label: "Port name", kind: "text" }, { key: "streetAddress", label: "Street address", kind: "text" },
    { key: "city", label: "City", kind: "text", span: 1 }, { key: "state", label: "State or province", kind: "text", optional: true, span: 1 },
    { key: "country", label: "Country", kind: "text", span: 1 }, { key: "postalCode", label: "Postal code", kind: "text", optional: true, span: 1 },
    { key: "nearestAirportName", label: "Nearest airport", kind: "text" }, { key: "numParkingSpots", label: "Parking spots", kind: "int", span: 1, helper: "0 if there is no parking" },
  ],
  toForm: (p) => ({ portName: p?.portName ?? "", streetAddress: p?.streetAddress ?? "", city: p?.city ?? "", state: p?.state ?? "", country: p?.country ?? "", postalCode: p?.postalCode ?? "", nearestAirportName: p?.nearestAirportName ?? "", numParkingSpots: p ? String(p.numParkingSpots) : "0" }),
  validate: (f) => ({
    portName: !f.portName?.trim() ? "Enter the port name." : undefined,
    streetAddress: !f.streetAddress?.trim() ? "Enter the street address." : undefined,
    city: !f.city?.trim() ? "Enter the city." : undefined,
    country: !f.country?.trim() ? "Enter the country." : undefined,
    nearestAirportName: !f.nearestAirportName?.trim() ? "Enter the nearest airport." : undefined,
    numParkingSpots: !isInt(f.numParkingSpots ?? "") || Number(f.numParkingSpots) < 0 ? "Enter a whole number, 0 or more." : undefined,
  }),
  fromForm: (f, id) => ({ portId: id, portName: f.portName.trim(), streetAddress: f.streetAddress.trim(), city: f.city.trim(), state: opt(f.state), country: f.country.trim(), postalCode: opt(f.postalCode), nearestAirportName: f.nearestAirportName.trim(), numParkingSpots: Number(f.numParkingSpots) }),
  usedBy: (p) => { const n = new Set(db.tripSegments.filter((s) => s.portId === p.portId).map((s) => s.tripId)).size; return n ? `the itinerary of ${plural(n, "trip")}` : null; },
  label: (p) => p.portName, searchText: (p) => `${p.portName} ${p.city} ${p.country}`,
};

// ---------------- Stateroom types ----------------
const typesCfg: CatalogConfig<StateroomType> = {
  title: "Stateroom types", singular: "stateroom type", context: "Cabin classes shared by every ship. Beds count guests aged 5 and over.", idKey: "stateroomTypeId",
  rows: () => db.stateroomTypes,
  columns: [
    { key: "name", label: "Type", render: (t) => t.typeName, sort: (t) => t.typeName },
    { key: "size", label: "Size", align: "right", render: (t) => `${t.sizeSqft} sq ft`, sort: (t) => t.sizeSqft },
    { key: "beds", label: "Beds, 5+", align: "right", render: (t) => t.numBeds, sort: (t) => t.numBeds },
    { key: "baths", label: "Bathrooms", align: "right", render: (t) => t.numBathrooms },
    { key: "balc", label: "Balconies", align: "right", render: (t) => t.numBalconies },
    { key: "used", label: "Cabins", align: "right", render: (t) => db.staterooms.filter((s) => s.stateroomTypeId === t.stateroomTypeId).length, sort: (t) => db.staterooms.filter((s) => s.stateroomTypeId === t.stateroomTypeId).length },
  ],
  fields: [
    { key: "typeName", label: "Type name", kind: "text" },
    { key: "sizeSqft", label: "Size, sq ft", kind: "int", span: 1 }, { key: "numBeds", label: "Beds", kind: "int", span: 1, helper: "Guests aged 5 and over" },
    { key: "numBathrooms", label: "Bathrooms", kind: "decimal", span: 1, helper: "Halves allowed, like 1.5" }, { key: "numBalconies", label: "Balconies", kind: "int", span: 1 },
  ],
  toForm: (t) => ({ typeName: t?.typeName ?? "", sizeSqft: t ? String(t.sizeSqft) : "", numBeds: t ? String(t.numBeds) : "", numBathrooms: t ? String(t.numBathrooms) : "1", numBalconies: t ? String(t.numBalconies) : "0" }),
  validate: (f, id) => ({
    typeName: !f.typeName?.trim() ? "Enter a type name." : db.stateroomTypes.some((t) => t.typeName.toLowerCase() === f.typeName.trim().toLowerCase() && t.stateroomTypeId !== id) ? "Another type already has this name." : undefined,
    sizeSqft: !isInt(f.sizeSqft ?? "") || Number(f.sizeSqft) <= 0 ? "Enter a whole number above 0." : undefined,
    numBeds: !isInt(f.numBeds ?? "") || Number(f.numBeds) <= 0 ? "Enter at least 1 bed." : undefined,
    numBathrooms: !isNum(f.numBathrooms ?? "") || Number(f.numBathrooms) <= 0 || (Number(f.numBathrooms) * 2) % 1 !== 0 ? "Enter a number above 0, in halves." : undefined,
    numBalconies: !isInt(f.numBalconies ?? "") || Number(f.numBalconies) < 0 ? "Enter 0 or more." : undefined,
  }),
  fromForm: (f, id) => ({ stateroomTypeId: id, typeName: f.typeName.trim(), sizeSqft: Number(f.sizeSqft), numBeds: Number(f.numBeds), numBathrooms: Number(f.numBathrooms), numBalconies: Number(f.numBalconies) }),
  usedBy: (t) => { const n = db.staterooms.filter((s) => s.stateroomTypeId === t.stateroomTypeId).length; return n ? plural(n, "cabin") : null; },
  label: (t) => t.typeName, searchText: (t) => t.typeName,
};

// ---------------- Entertainment ----------------
const entCfg: CatalogConfig<Entertainment> = {
  title: "Entertainment", singular: "activity", context: "Activity types. Free by default; a fee, if set, is charged at check-in.", idKey: "entertainmentId",
  rows: () => db.entertainment,
  columns: [
    { key: "name", label: "Activity", render: (e) => e.entertainmentName, sort: (e) => e.entertainmentName },
    { key: "fee", label: "Fee per guest", align: "right", render: (e) => (e.feeUsd ? money(e.feeUsd) : <span className="text-muted">Free</span>), sort: (e) => e.feeUsd },
    { key: "age", label: "Minimum age", align: "right", render: (e) => e.minAge ?? <span className="text-muted">None</span>, sort: (e) => e.minAge ?? 0 },
    { key: "units", label: "Units across fleet", align: "right", render: (e) => db.entertainmentUnits.filter((u) => u.entertainmentId === e.entertainmentId).length },
  ],
  fields: [
    { key: "entertainmentName", label: "Activity name", kind: "text" },
    { key: "feeUsd", label: "Fee per guest", kind: "money", span: 1, helper: "0 means free" }, { key: "minAge", label: "Minimum age", kind: "int", span: 1, optional: true },
  ],
  toForm: (e) => ({ entertainmentName: e?.entertainmentName ?? "", feeUsd: e ? e.feeUsd.toFixed(2) : "0.00", minAge: e?.minAge != null ? String(e.minAge) : "" }),
  validate: (f) => ({
    entertainmentName: !f.entertainmentName?.trim() ? "Enter the activity name." : undefined,
    feeUsd: !isNum(f.feeUsd ?? "") || Number(f.feeUsd) < 0 ? "Enter 0 or more." : undefined,
    minAge: f.minAge?.trim() && (!isInt(f.minAge) || Number(f.minAge) < 0) ? "Enter a whole number, or leave empty." : undefined,
  }),
  fromForm: (f, id) => ({ entertainmentId: id, entertainmentName: f.entertainmentName.trim(), feeUsd: Math.round(Number(f.feeUsd) * 100) / 100, minAge: f.minAge?.trim() ? Number(f.minAge) : undefined }),
  usedBy: (e) => {
    const u = db.entertainmentUnits.filter((x) => x.entertainmentId === e.entertainmentId).length;
    const r = db.entReservations.filter((x) => x.entertainmentId === e.entertainmentId).length;
    return u || r ? [u ? plural(u, "unit") : "", r ? plural(r, "reservation") : ""].filter(Boolean).join(" and ") : null;
  },
  label: (e) => e.entertainmentName, searchText: (e) => e.entertainmentName,
};

// ---------------- Packages ----------------
const pkgCfg: CatalogConfig<Package> = {
  title: "Packages", singular: "package", context: "Bought per guest aged 5 and over, for the whole trip. Minimum age is checked at the trip's start date.", idKey: "packageId",
  rows: () => db.packages,
  columns: [
    { key: "name", label: "Package", render: (p) => p.packageName, sort: (p) => p.packageName },
    { key: "cat", label: "Category", render: (p) => <Tag tone={p.packageCategory === "BEVERAGE" ? "info" : p.packageCategory === "DINING" ? "warning" : "neutral"}>{titleCase(p.packageCategory)}</Tag>, sort: (p) => p.packageCategory },
    { key: "price", label: "Price", align: "right", render: (p) => money(p.priceUsd), sort: (p) => p.priceUsd },
    { key: "unit", label: "Charged", render: (p) => (p.pricingUnit === "PER_NIGHT" ? "Per night" : "Per trip") },
    { key: "age", label: "Minimum age", align: "right", render: (p) => p.minAge ?? <span className="text-muted">5</span>, sort: (p) => p.minAge ?? 5 },
    { key: "sold", label: "Sold", align: "right", render: (p) => db.passengerPackages.filter((x) => x.packageId === p.packageId).length, sort: (p) => db.passengerPackages.filter((x) => x.packageId === p.packageId).length },
  ],
  fields: [
    { key: "packageName", label: "Package name", kind: "text" },
    { key: "packageCategory", label: "Category", kind: "select", span: 1, options: [["BEVERAGE", "Beverage"], ["INTERNET", "Internet"], ["DINING", "Dining"]] },
    { key: "pricingUnit", label: "Charged", kind: "select", span: 1, options: [["PER_NIGHT", "Per night"], ["PER_TRIP", "Per trip"]] },
    { key: "priceUsd", label: "Price per guest", kind: "money", span: 1 },
    { key: "minAge", label: "Minimum age", kind: "int", span: 1, optional: true, helper: "Empty means the usual 5 and over" },
  ],
  toForm: (p) => ({ packageName: p?.packageName ?? "", packageCategory: p?.packageCategory ?? "", pricingUnit: p?.pricingUnit ?? "", priceUsd: p ? p.priceUsd.toFixed(2) : "", minAge: p?.minAge != null ? String(p.minAge) : "" }),
  validate: (f) => ({
    packageName: !f.packageName?.trim() ? "Enter the package name." : undefined,
    packageCategory: !f.packageCategory ? "Choose a category." : undefined,
    pricingUnit: !f.pricingUnit ? "Choose how it is charged." : undefined,
    priceUsd: !isNum(f.priceUsd ?? "") || Number(f.priceUsd) < 0 ? "Enter 0 or more." : undefined,
    minAge: f.minAge?.trim() && (!isInt(f.minAge) || Number(f.minAge) < 0) ? "Enter a whole number, or leave empty." : undefined,
  }),
  fromForm: (f, id) => ({ packageId: id, packageName: f.packageName.trim(), packageCategory: f.packageCategory as Package["packageCategory"], pricingUnit: f.pricingUnit as Package["pricingUnit"], priceUsd: Math.round(Number(f.priceUsd) * 100) / 100, minAge: f.minAge?.trim() ? Number(f.minAge) : undefined }),
  usedBy: (p) => { const n = db.passengerPackages.filter((x) => x.packageId === p.packageId).length; return n ? `${plural(n, "guest")} who bought it` : null; },
  label: (p) => p.packageName, searchText: (p) => `${p.packageName} ${p.packageCategory}`,
};

export const PortsPage = () => <CatalogPage cfg={portsCfg} />;
export const StateroomTypesPage = () => <CatalogPage cfg={typesCfg} />;
export const EntertainmentPage = () => <CatalogPage cfg={entCfg} />;
export const PackagesPage = () => <CatalogPage cfg={pkgCfg} />;
