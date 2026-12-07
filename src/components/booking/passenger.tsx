// Passenger form and picker (Phase 8). Email and phone are unique business keys: a returning guest is matched,
// never duplicated (handoff workflow C1). The picker also enforces one group per passenger per trip (rule 1).
import * as React from "react";
import { Search, UserPlus, Check } from "lucide-react";
import * as db from "@/mock/data";
import type { Gender, Passenger } from "@/mock/types";
import { mutate, nextId } from "@/mock/store";
import { ageOn, tripSummary } from "@/lib/derive";
import { oneGroupPerTrip } from "@/lib/rules";
import { date } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Field, focusFirstInvalid } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

// The same patterns as the Part 1 CHECK constraints
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const PHONE_RE = /^[+]?[0-9 ()-]{7,20}$/;
const digits = (s: string) => s.replace(/\D/g, "");

export function findByContact(q: string): Passenger[] {
  const t = q.trim().toLowerCase();
  if (t.length < 2) return [];
  const d = digits(t);
  return db.passengers.filter((p) =>
    p.email.toLowerCase().includes(t) || (d.length >= 3 && digits(p.phone).includes(d)) || `${p.firstName} ${p.lastName}`.toLowerCase().includes(t));
}

type Form = Record<"firstName" | "lastName" | "dateOfBirth" | "gender" | "nationality" | "email" | "phone" | "streetAddress" | "city" | "state" | "country" | "postalCode", string>;
const empty: Form = { firstName: "", lastName: "", dateOfBirth: "", gender: "", nationality: "", email: "", phone: "", streetAddress: "", city: "", state: "", country: "", postalCode: "" };

/** Create or edit a passenger in a drawer. Shows a match card instead of letting a duplicate through. */
export function PassengerDrawer({ target, onClose, onSaved, prefill, onUseExisting, checkUse }: {
  target: Passenger | "new" | null; onClose: () => void; onSaved?: (id: number) => void; prefill?: Partial<Form>; onUseExisting?: (id: number) => void;
  /** Why the matched record cannot be used here (rule 1, already added), or null. */
  checkUse?: (id: number) => string | null;
}) {
  const p = target && target !== "new" ? target : undefined;
  const [f, setF] = React.useState<Form>(empty);
  const [tried, setTried] = React.useState(false);
  React.useEffect(() => {
    setTried(false);
    setF(p ? { firstName: p.firstName, lastName: p.lastName, dateOfBirth: p.dateOfBirth, gender: p.gender, nationality: p.nationality, email: p.email, phone: p.phone, streetAddress: p.streetAddress, city: p.city, state: p.state ?? "", country: p.country, postalCode: p.postalCode ?? "" } : { ...empty, ...prefill });
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const emailDup = db.passengers.find((x) => x.email.toLowerCase() === f.email.trim().toLowerCase() && x.passengerId !== p?.passengerId);
  const phoneDup = db.passengers.find((x) => digits(x.phone) === digits(f.phone) && digits(f.phone).length >= 7 && x.passengerId !== p?.passengerId);
  const dup = emailDup ?? phoneDup;
  const errs: Partial<Record<keyof Form, string>> = {
    firstName: !f.firstName.trim() ? "Enter a first name." : undefined,
    lastName: !f.lastName.trim() ? "Enter a last name." : undefined,
    dateOfBirth: !f.dateOfBirth ? "Enter the date of birth." : f.dateOfBirth > new Date().toISOString().slice(0, 10) ? "The date of birth is in the future." : undefined,
    gender: !f.gender ? "Choose one." : undefined,
    nationality: !f.nationality.trim() ? "Enter a nationality." : undefined,
    email: !EMAIL_RE.test(f.email.trim()) ? "Enter an email like name@example.com." : emailDup ? `Already on file for ${emailDup.firstName} ${emailDup.lastName}.` : undefined,
    phone: !PHONE_RE.test(f.phone.trim()) ? "Use 7 to 20 digits; spaces, brackets, dashes and a leading + are fine." : phoneDup ? `Already on file for ${phoneDup.firstName} ${phoneDup.lastName}.` : undefined,
    streetAddress: !f.streetAddress.trim() ? "Enter the street address." : undefined,
    city: !f.city.trim() ? "Enter the city." : undefined,
    country: !f.country.trim() ? "Enter the country." : undefined,
  };
  const valid = !Object.values(errs).some(Boolean);
  function save() {
    setTried(true); if (!valid) { focusFirstInvalid("#px-form"); return; }
    const v: Omit<Passenger, "passengerId"> = {
      firstName: f.firstName.trim(), lastName: f.lastName.trim(), dateOfBirth: f.dateOfBirth, gender: f.gender as Gender, nationality: f.nationality.trim(),
      email: f.email.trim(), phone: f.phone.trim(), streetAddress: f.streetAddress.trim(), city: f.city.trim(), state: f.state.trim() || undefined, country: f.country.trim(), postalCode: f.postalCode.trim() || undefined,
    };
    let id = p?.passengerId ?? 0;
    mutate(() => { if (p) Object.assign(p, v); else { id = nextId(db.passengers, "passengerId"); db.passengers.push({ passengerId: id, ...v }); } });
    onSaved?.(id); onClose();
  }
  const fld = (k: keyof Form, label: string, extra: Partial<React.ComponentProps<typeof Input>> = {}, opts: { optional?: boolean; span?: 1 | 2; helper?: string } = {}) => (
    <Field id={`px-${k}`} label={label} optional={opts.optional} helper={opts.helper} error={tried || ((k === "email" || k === "phone") && dup) ? errs[k] : undefined} className={opts.span === 2 ? "col-span-2" : undefined}>
      <Input value={f[k]} onChange={set(k)} {...extra} />
    </Field>
  );
  return (
    <Sheet open={target !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent>
        <SheetHeader><SheetTitle>{p ? `${p.firstName} ${p.lastName}` : "New passenger"}</SheetTitle><SheetDescription>One record per real person. Email and phone must be unique.</SheetDescription></SheetHeader>
        <SheetBody>
          {dup && onUseExisting ? (() => {
            const blocked = checkUse?.(dup.passengerId) ?? null;
            return (
              <div role="status" className="mb-5 flex items-center justify-between gap-3 rounded-md border border-sea/30 bg-info-soft px-4 py-3">
                <p className="text-base text-ink"><span className="font-medium">{dup.firstName} {dup.lastName}</span> is already on file with this {emailDup ? "email" : "phone"}.{blocked ? <span className="mt-1 block text-sm text-danger">{blocked}</span> : null}</p>
                <Button size="sm" variant="primary" disabled={!!blocked} onClick={() => { if (blocked) return; onUseExisting(dup.passengerId); onClose(); }}>Use this passenger</Button>
              </div>
            );
          })() : null}
          <form id="px-form" noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid grid-cols-2 gap-x-4 gap-y-2">
            {fld("firstName", "First name", { autoComplete: "off" })}{fld("lastName", "Last name", { autoComplete: "off" })}
            {fld("dateOfBirth", "Date of birth", { type: "date", max: new Date().toISOString().slice(0, 10) }, { helper: f.dateOfBirth ? `Age ${ageOn(f.dateOfBirth)} today` : "Used for beds and package ages" })}
            <Field id="px-gender" label="Gender" error={tried ? errs.gender : undefined}>
              <Select value={f.gender} onValueChange={(v) => setF({ ...f, gender: v })}>
                <SelectTrigger id="px-gender"><SelectValue placeholder="Choose" /></SelectTrigger>
                <SelectContent><SelectItem value="FEMALE">Female</SelectItem><SelectItem value="MALE">Male</SelectItem><SelectItem value="OTHER">Other</SelectItem></SelectContent>
              </Select>
            </Field>
            {fld("email", "Email", { type: "email", inputMode: "email", autoComplete: "off" }, { span: 2 })}
            {fld("phone", "Phone", { type: "tel", inputMode: "tel", autoComplete: "off" })}{fld("nationality", "Nationality")}
            {fld("streetAddress", "Street address", {}, { span: 2 })}
            {fld("city", "City")}{fld("state", "State or province", {}, { optional: true })}
            {fld("country", "Country")}{fld("postalCode", "Postal code", {}, { optional: true })}
          </form>
        </SheetBody>
        <SheetFooter><SheetClose asChild><Button variant="ghost">Cancel</Button></SheetClose><Button type="submit" form="px-form" variant="primary">{p ? "Save passenger" : "Create passenger"}</Button></SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

/** Search the directory by email, phone or name and pick a passenger, or create one. */
export function PassengerPicker({ tripId, exclude = [], onPick, label = "Find a passenger", autoFocus }: {
  tripId?: number; exclude?: number[]; onPick: (id: number) => void; label?: string; autoFocus?: boolean;
}) {
  const [q, setQ] = React.useState("");
  const [creating, setCreating] = React.useState(false);
  const results = findByContact(q).slice(0, 6);
  const start = tripId ? tripSummary(tripId).startDate : undefined;
  const looksEmail = q.includes("@");
  const looksPhone = digits(q).length >= 7 && !looksEmail;
  return (
    <div>
      <label htmlFor="pax-search" className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <Input id="pax-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Email, phone or name" className="h-10 pl-9" autoComplete="off" autoFocus={autoFocus} />
      </div>
      {q.trim().length >= 2 ? (
        <ul className="mt-2 list-none divide-y divide-rule overflow-hidden rounded-md border border-rule bg-surface p-0" aria-live="polite">
          {results.map((p) => {
            const taken = exclude.includes(p.passengerId);
            const clash = tripId && !taken ? oneGroupPerTrip(p.passengerId, tripId) : null;
            const disabled = taken || !!clash;
            return (
              <li key={p.passengerId}>
                <button type="button" disabled={disabled} onClick={() => { onPick(p.passengerId); setQ(""); }}
                  className={cn("flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left", disabled ? "cursor-not-allowed" : "hover:bg-paper-2")}>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-base", disabled ? "text-muted" : "font-medium text-ink")}>{p.firstName} {p.lastName}<span className="ml-2 text-sm font-normal whitespace-nowrap text-muted">age {ageOn(p.dateOfBirth, start)}{start ? " at sailing" : ""}</span></span>
                    <span className="block truncate text-sm text-muted">{p.email}</span>
                    {clash ? <span className="mt-0.5 block text-xs text-danger">{clash}</span> : null}
                  </span>
                  {taken ? <span className="flex shrink-0 items-center gap-1 text-sm text-success"><Check className="size-4" aria-hidden />Added</span> : clash ? null : <span className="shrink-0 text-sm text-sea">Add</span>}
                </button>
              </li>
            );
          })}
          {results.length === 0 ? <li className="px-4 py-3 text-base text-ink-2">No passenger matches "{q.trim()}".</li> : null}
          <li><button type="button" onClick={() => setCreating(true)} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-base text-sea hover:bg-paper-2"><UserPlus className="size-4" aria-hidden />Create a new passenger{looksEmail || looksPhone ? ` with this ${looksEmail ? "email" : "phone"}` : ""}</button></li>
        </ul>
      ) : <p className="mt-1.5 text-xs text-muted">Search first. Returning guests keep one record across every trip.</p>}
      <PassengerDrawer target={creating ? "new" : null} onClose={() => setCreating(false)} onSaved={(id) => { onPick(id); setQ(""); }} onUseExisting={(id) => { onPick(id); setQ(""); }}
        checkUse={(id) => (exclude.includes(id) ? "Already in this booking." : tripId ? oneGroupPerTrip(id, tripId) : null)}
        prefill={looksEmail ? { email: q.trim() } : looksPhone ? { phone: q.trim() } : {}} />
    </div>
  );
}

export const paxLine = (id: number, tripId?: number) => {
  const p = db.passengers.find((x) => x.passengerId === id)!;
  const age = ageOn(p.dateOfBirth, tripId ? tripSummary(tripId).startDate : undefined);
  return { name: `${p.firstName} ${p.lastName}`, age, under5: age < 5, dob: date(p.dateOfBirth) };
};
