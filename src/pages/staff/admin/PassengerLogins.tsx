// Passenger logins (Phase 6, admin). Give a passenger from the master directory a portal login:
// username is their email, first password is their date of birth (DDMMYYYY), changed on first sign-in (handoff 4).
import * as React from "react";
import { EmptyState } from "@/components/domain/states";
import { useSearchParams } from "react-router";
import * as db from "@/mock/data";
import { mutate, nextId, useDb } from "@/mock/store";
import { withUndo } from "@/components/ui/undo";
import { useSession } from "@/app/session";
import { date } from "@/lib/format";
import { PageHeader } from "@/components/domain/page-header";
import { SearchBox, TableFrame, Toolbar } from "@/components/domain/table-tools";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { Tag } from "@/components/ui/misc";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { KeyValues } from "@/components/domain/table-tools";

const dobPassword = (dob: string) => dob.split("-").reverse().join("");

export function PassengerLogins() {
  useDb();
  const { session } = useSession();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const show = params.get("show") ?? "all";
  const set = (k: string, v: string) => { const n = new URLSearchParams(params); if (v && v !== "all") n.set(k, v); else n.delete(k); setParams(n, { replace: true }); };
  const [confirming, setConfirming] = React.useState<number | null>(null);

  const rows = db.passengers.map((p) => {
    const pa = db.passengerAccounts.find((x) => x.passengerId === p.passengerId);
    const a = pa ? db.userAccounts.find((u) => u.accountId === pa.accountId) : undefined;
    return { p, a };
  }).filter(({ p, a }) => (show === "all" || (show === "with" ? !!a : !a)) && (!q || `${p.firstName} ${p.lastName} ${p.email}`.toLowerCase().includes(q.toLowerCase())))
    .sort((x, y) => x.p.lastName.localeCompare(y.p.lastName) || x.p.firstName.localeCompare(y.p.firstName));
  const target = confirming ? db.passengers.find((p) => p.passengerId === confirming) : undefined;

  function create() {
    if (!target) return;
    mutate(() => {
      const accountId = nextId(db.userAccounts, "accountId");
      db.userAccounts.push({ accountId, username: target.email, isActive: true, mustChangePassword: true, createdDate: new Date().toISOString().slice(0, 16), createdBy: session?.accountId, accountType: "PASSENGER" });
      db.passengerAccounts.push({ accountId, passengerId: target.passengerId });
    });
    setConfirming(null);
  }

  return (
    <div>
      <PageHeader title="Passenger logins" context="Portal access for passengers in the directory. One login per passenger." />
      <Toolbar>
        <SearchBox value={q} onChange={(v) => set("q", v)} placeholder="Search name or email" />
        <Select value={show} onValueChange={(v) => set("show", v)}>
          <SelectTrigger className="w-52" aria-label="Show"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All passengers</SelectItem><SelectItem value="with">With a login</SelectItem><SelectItem value="without">Without a login</SelectItem></SelectContent>
        </Select>
      </Toolbar>
      {rows.length === 0 ? <EmptyState title="No passengers match" body="Change the search or the filter." action={<Button size="sm" variant="secondary" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>} /> : (
      <TableFrame footer={`${db.passengerAccounts.length} of ${db.passengers.length} passengers have a login`}>
        <Table>
          <THead><tr><Th>Passenger</Th><Th>Username</Th><Th>Date of birth</Th><Th>Login</Th><Th>Created</Th><Th className="w-48"><span className="sr-only">Actions</span></Th></tr></THead>
          <TBody>
            {rows.map(({ p, a }) => (
              <Tr key={p.passengerId}>
                <Td className="font-medium">{p.firstName} {p.lastName}</Td>
                <Td className="font-mono text-sm">{a ? a.username : <span className="text-muted">{p.email}</span>}</Td>
                <Td>{date(p.dateOfBirth)}</Td>
                <Td>{!a ? <Tag>No login</Tag> : !a.isActive ? <Tag>Turned off</Tag> : a.mustChangePassword ? <Tag tone="warning">First password</Tag> : <Tag tone="success">Active</Tag>}</Td>
                <Td>{a ? date(a.createdDate) : ""}</Td>
                <Td align="right">
                  {!a ? <Button size="sm" variant="secondary" onClick={() => setConfirming(p.passengerId)}>Create login</Button> : (
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => mutate(() => { a.mustChangePassword = true; })}>Reset to birth date</Button>
                      <Button size="sm" variant="ghost" onClick={() => { const id = a.accountId; const run = () => { const x = db.userAccounts.find((u) => u.accountId === id)!; x.isActive = !x.isActive; }; if (a.isActive) withUndo("Portal login turned off", run); else mutate(run); }}>{a.isActive ? "Turn off" : "Turn on"}</Button>
                    </div>
                  )}
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </TableFrame>
      )}

      <Dialog open={!!target} onOpenChange={(o) => !o && setConfirming(null)}>
        <DialogContent>
          <DialogTitle>Create a portal login for {target?.firstName} {target?.lastName}?</DialogTitle>
          <DialogDescription>They can see their voyage, cabin, packages and statement, and change their password.</DialogDescription>
          {target ? (
            <KeyValues className="mt-5 rounded-md bg-paper-2 p-4" items={[
              ["Username", <span className="font-mono">{target.email}</span>],
              ["First password", <span className="font-mono">{dobPassword(target.dateOfBirth)}</span>],
              ["Must change it", "At first sign-in"],
            ]} />
          ) : null}
          <p className="mt-3 text-sm text-muted">The first password is their date of birth as day, month, year. Tell them in person or by phone.</p>
          <DialogFooter><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><Button variant="primary" onClick={create}>Create login</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
