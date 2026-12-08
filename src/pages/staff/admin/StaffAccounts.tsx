// Staff accounts (Phase 6, admin only). Create staff, set permission level, turn accounts on and off,
// reset passwords. Admins cannot change their own role or turn themselves off.
import * as React from "react";
import { useSearchParams } from "react-router";
import { MoreHorizontal, Plus, Copy } from "lucide-react";
import * as db from "@/mock/data";
import type { PermissionLevel } from "@/mock/types";
import { mutate, nextId, useDb } from "@/mock/store";
import { withUndo } from "@/components/ui/undo";
import { ROLE_LABEL } from "@/lib/rules";
import { date, dateTime } from "@/lib/format";
import { useSession } from "@/app/session";
import { PageHeader } from "@/components/domain/page-header";
import { SearchBox, TableFrame, Toolbar, useSort, RowAction } from "@/components/domain/table-tools";
import { EmptyState } from "@/components/domain/states";
import { Button } from "@/components/ui/button";
import { Field, focusFirstInvalid } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/choice";
import { Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/overlay";
import { SortTh, Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { Tag } from "@/components/ui/misc";
import { toast } from "@/components/ui/toaster";

const LEVELS: PermissionLevel[] = ["ADMIN", "TRIPS_AND_BOOKINGS", "BOOKINGS_ONLY"];
const LEVEL_HELP: Record<PermissionLevel, string> = {
  ADMIN: "Everything, including staff accounts, catalogs and ships",
  TRIPS_AND_BOOKINGS: "Trips, itineraries and cabin pricing, plus all booking work",
  BOOKINGS_ONLY: "Passengers, groups, cabins, packages, entertainment and payments",
};
/** A readable temporary password. Mockup only: the real app generates and hashes it on the server. */
export function tempPassword() {
  const words = ["Harbor", "Anchor", "Compass", "Mooring", "Beacon", "Tiller"];
  return `${words[Math.floor(Math.random() * words.length)]}-${Math.floor(1000 + Math.random() * 9000)}`;
}

interface Row { accountId: number; name: string; username: string; level: PermissionLevel; active: boolean; mustChange: boolean; created: string; createdBy: string }

export function StaffAccounts() {
  useDb();
  const { session } = useSession();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const levelFilter = (params.get("level") ?? "ALL") as PermissionLevel | "ALL";
  const setParam = (k: string, v: string) => { const n = new URLSearchParams(params); if (v && v !== "ALL") n.set(k, v); else n.delete(k); setParams(n, { replace: true }); };
  const [editing, setEditing] = React.useState<number | "new" | null>(params.get("new") ? "new" : null);
  const sort = useSort<"name" | "level" | "created">("name");

  const rows: Row[] = db.staffAccounts.map((s) => {
    const a = db.userAccounts.find((u) => u.accountId === s.accountId)!;
    const by = db.staffAccounts.find((x) => x.accountId === a.createdBy);
    return { accountId: s.accountId, name: `${s.firstName} ${s.lastName}`, username: a.username, level: s.permissionLevel, active: a.isActive, mustChange: a.mustChangePassword, created: a.createdDate, createdBy: by ? `${by.firstName} ${by.lastName}` : "Seeded" };
  });
  const filtered = sort.sort(
    rows.filter((r) => (levelFilter === "ALL" || r.level === levelFilter) && (!q || `${r.name} ${r.username}`.toLowerCase().includes(q.toLowerCase()))),
    (r, k) => (k === "name" ? r.name : k === "level" ? LEVELS.indexOf(r.level) : r.created),
  );

  return (
    <div>
      <PageHeader title="Staff accounts" context="Who can sign in to the staff app, and what each person can do." actions={<Button variant="primary" onClick={() => setEditing("new")}><Plus aria-hidden />New staff account</Button>} />
      <Toolbar>
        <SearchBox value={q} onChange={(v) => setParam("q", v)} placeholder="Search name or username" />
        <Select value={levelFilter} onValueChange={(v) => setParam("level", v)}>
          <SelectTrigger className="w-56" aria-label="Permission level"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All permission levels</SelectItem>
            {LEVELS.map((l) => <SelectItem key={l} value={l}>{ROLE_LABEL[l]}</SelectItem>)}
          </SelectContent>
        </Select>
      </Toolbar>
      {filtered.length === 0 ? (
        <EmptyState title="No staff match these filters" body="Clear the search or choose all permission levels." action={<Button size="sm" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>} />
      ) : (
        <TableFrame footer={`${filtered.length} of ${rows.length} accounts`}>
          <Table>
            <THead><tr>
              <SortTh dir={sort.dirFor("name")} onSort={() => sort.toggle("name")}>Name</SortTh>
              <Th>Username</Th>
              <SortTh dir={sort.dirFor("level")} onSort={() => sort.toggle("level")}>Permission level</SortTh>
              <Th>Status</Th>
              <SortTh dir={sort.dirFor("created")} onSort={() => sort.toggle("created")}>Created</SortTh>
              <Th>Created by</Th><Th className="w-12"><span className="sr-only">Actions</span></Th>
            </tr></THead>
            <TBody>
              {filtered.map((r) => (
                <Tr key={r.accountId} className="cursor-pointer" onClick={() => setEditing(r.accountId)}>
                  <Td><RowAction onClick={() => setEditing(r.accountId)}>{r.name}</RowAction>{r.accountId === session?.accountId ? <span className="ml-2 text-sm font-normal text-muted">You</span> : null}</Td>
                  <Td className="font-mono text-sm">{r.username}</Td>
                  <Td>{ROLE_LABEL[r.level]}</Td>
                  <Td>{!r.active ? <Tag>Turned off</Tag> : r.mustChange ? <Tag tone="warning">Temporary password</Tag> : <Tag tone="success">Active</Tag>}</Td>
                  <Td>{date(r.created)}</Td>
                  <Td>{r.createdBy}</Td>
                  <Td align="right" onClick={(e) => e.stopPropagation()}>
                    <Menu>
                      <MenuTrigger asChild><Button size="icon-sm" variant="ghost" aria-label={`Actions for ${r.name}`}><MoreHorizontal aria-hidden /></Button></MenuTrigger>
                      <MenuContent>
                        <MenuItem onSelect={() => setEditing(r.accountId)}>Edit</MenuItem>
                        <MenuItem disabled={r.accountId === session?.accountId} onSelect={() => { const p = tempPassword(); mutate(() => { const a = db.userAccounts.find((u) => u.accountId === r.accountId)!; a.mustChangePassword = true; }); toast.success(`Temporary password for ${r.name}`, { description: `${p}. They must change it when they sign in.`, duration: 10000 }); }}>Reset password</MenuItem>
                        <MenuItem disabled={r.accountId === session?.accountId} tone={r.active ? "danger" : undefined} onSelect={() => { const turnOff = r.active; const run = () => { const a = db.userAccounts.find((u) => u.accountId === r.accountId)!; a.isActive = !a.isActive; }; if (turnOff) withUndo(`${r.name} can no longer sign in`, run); else mutate(run); }}>{r.active ? "Turn off account" : "Turn on account"}</MenuItem>
                      </MenuContent>
                    </Menu>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </TableFrame>
      )}
      <StaffDrawer id={editing} onClose={() => { setEditing(null); if (params.get("new")) setParam("new", ""); }} selfId={session?.accountId} />
    </div>
  );
}

function StaffDrawer({ id, onClose, selfId }: { id: number | "new" | null; onClose: () => void; selfId?: number }) {
  const isNew = id === "new";
  const existing = typeof id === "number" ? db.staffAccounts.find((s) => s.accountId === id) : undefined;
  const acct = typeof id === "number" ? db.userAccounts.find((u) => u.accountId === id) : undefined;
  const isSelf = id === selfId;
  const [first, setFirst] = React.useState(""); const [last, setLast] = React.useState("");
  const [username, setUsername] = React.useState(""); const [level, setLevel] = React.useState<PermissionLevel>("BOOKINGS_ONLY");
  const [active, setActive] = React.useState(true); const [pw, setPw] = React.useState(""); const [tried, setTried] = React.useState(false);
  React.useEffect(() => {
    setTried(false);
    if (isNew) { setFirst(""); setLast(""); setUsername(""); setLevel("BOOKINGS_ONLY"); setActive(true); setPw(tempPassword()); }
    else if (existing && acct) { setFirst(existing.firstName); setLast(existing.lastName); setUsername(acct.username); setLevel(existing.permissionLevel); setActive(acct.isActive); setPw(""); }
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Suggest a username only once both names are typed
  const suggested = first.trim() && last.trim() ? `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, "") : "";
  const uname = (username || (isNew ? suggested : "")).trim().toLowerCase();
  const taken = db.userAccounts.some((u) => u.username.toLowerCase() === uname && u.accountId !== id);
  const errs = {
    first: !first.trim() ? "Enter a first name." : undefined,
    last: !last.trim() ? "Enter a last name." : undefined,
    username: uname.length < 3 ? "Usernames are at least 3 characters." : taken ? "Another account already uses this username." : undefined,
  };
  const valid = !errs.first && !errs.last && !errs.username;

  function save() {
    setTried(true);
    if (!valid) { focusFirstInvalid(); return; }
    mutate(() => {
      if (isNew) {
        const accountId = nextId(db.userAccounts, "accountId");
        db.userAccounts.push({ accountId, username: uname, isActive: true, mustChangePassword: true, createdDate: new Date().toISOString().slice(0, 16), createdBy: selfId, accountType: "STAFF" });
        db.staffAccounts.push({ accountId, firstName: first.trim(), lastName: last.trim(), permissionLevel: level });
      } else if (existing && acct) {
        existing.firstName = first.trim(); existing.lastName = last.trim(); acct.username = uname;
        if (!isSelf) { existing.permissionLevel = level; acct.isActive = active; }
      }
    });
    toast.success(isNew ? `${first} ${last} can now sign in` : "Account saved", isNew ? { description: `Username ${uname}, temporary password ${pw}. Share it privately; they change it on first sign-in.`, duration: 12000 } : undefined);
    onClose();
  }

  return (
    <Sheet open={id !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{isNew ? "New staff account" : `${existing?.firstName} ${existing?.lastName}`}</SheetTitle>
          <SheetDescription>{isNew ? "They sign in with a temporary password and must change it." : `Created ${acct ? dateTime(acct.createdDate) : ""}`}</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <form id="staff-form" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-x-4">
              <Field id="sa-first" label="First name" error={tried ? errs.first : undefined}><Input value={first} onChange={(e) => setFirst(e.target.value)} autoComplete="off" /></Field>
              <Field id="sa-last" label="Last name" error={tried ? errs.last : undefined}><Input value={last} onChange={(e) => setLast(e.target.value)} autoComplete="off" /></Field>
            </div>
            <Field id="sa-user" label="Username" helper={isNew && !username ? (suggested ? `Suggested: ${suggested}` : "Usually first.last") : "Used to sign in"} error={tried || (username && taken) ? errs.username : undefined}>
              <Input value={username} placeholder={isNew ? suggested || "first.last" : undefined} onChange={(e) => setUsername(e.target.value)} className="font-mono" autoComplete="off" />
            </Field>
            <fieldset disabled={isSelf} className="flex flex-col gap-2 disabled:opacity-100">
              <legend className="mb-1.5 text-sm font-medium text-ink">Permission level</legend>
              {LEVELS.map((l) => (
                <label key={l} className={`flex cursor-pointer items-start gap-3 rounded-sm border px-3 py-2.5 transition-colors duration-(--dur-short) ${level === l ? "border-navy-700 bg-paper-2" : "border-rule-strong hover:bg-paper-2"} ${isSelf ? "cursor-not-allowed text-muted" : ""}`}>
                  <input type="radio" name="level" value={l} checked={level === l} onChange={() => setLevel(l)} className="mt-1 accent-navy-700" />
                  <span><span className="block text-base font-medium text-ink">{ROLE_LABEL[l]}</span><span className="block text-sm text-ink-2">{LEVEL_HELP[l]}</span></span>
                </label>
              ))}
              {isSelf ? <p className="text-sm text-muted">You cannot change your own permission level. Ask another admin.</p> : null}
            </fieldset>
            {!isNew ? (
              <label className={`mt-4 flex min-h-11 items-center justify-between border-t border-rule pt-4 text-base ${isSelf ? "text-muted" : ""}`}>
                <span><span className="block text-ink">Account is on</span><span className="block text-sm text-muted">{isSelf ? "You cannot turn off your own account" : "Turned-off accounts cannot sign in"}</span></span>
                <Switch checked={active} onCheckedChange={setActive} disabled={isSelf} />
              </label>
            ) : (
              <div className="mt-4 rounded-md border border-rule bg-paper-2 px-4 py-3">
                <p className="text-sm text-ink-2">Temporary password</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-mono text-md text-ink">{pw}</span>
                  <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard?.writeText(pw).catch(() => {}); toast("Copied"); }}><Copy aria-hidden />Copy</Button>
                </div>
                <p className="mt-1 text-sm text-muted">Shown once. Stored hashed; they must change it at first sign-in.</p>
              </div>
            )}
          </form>
        </SheetBody>
        <SheetFooter>
          <SheetClose asChild><Button variant="ghost">Cancel</Button></SheetClose>
          <Button type="submit" form="staff-form" variant="primary">{isNew ? "Create account" : "Save account"}</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
