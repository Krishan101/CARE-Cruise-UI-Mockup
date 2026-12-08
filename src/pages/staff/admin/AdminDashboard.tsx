// Admin dashboard (Phase 6): fleet and account health. Operations only, no revenue (handoff section 2).
import { Link } from "react-router";
import { ArrowRight, Lock, Unlock } from "lucide-react";
import * as db from "@/mock/data";
import { useDb } from "@/mock/store";
import { isShipLocked, shipLockedBy, ROLE_LABEL } from "@/lib/rules";
import { date, TODAY_ISO } from "@/lib/format";
import { PageHeader } from "@/components/domain/page-header";
import { Stat, StatRow } from "@/components/domain/stat";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { Tag } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { TableFrame } from "@/components/domain/table-tools";

export function AdminDashboard() {
  useDb();
  const ships = db.ships;
  const locked = ships.filter((s) => isShipLocked(s.shipId)).length;
  const staff = db.userAccounts.filter((a) => a.accountType === "STAFF");
  const activeStaff = staff.filter((a) => a.isActive).length;
  const paxLogins = db.passengerAccounts.length;
  const onSale = db.trips.filter((t) => t.status === "ON_SALE").length;
  const drafts = db.trips.filter((t) => t.status === "DRAFT").length;
  const mustChange = db.userAccounts.filter((a) => a.mustChangePassword && a.isActive).length;
  const recent = [...db.userAccounts].sort((a, b) => b.createdDate.localeCompare(a.createdDate)).slice(0, 6);
  const nameOf = (accountId?: number) => {
    const st = db.staffAccounts.find((s) => s.accountId === accountId);
    return st ? `${st.firstName} ${st.lastName}` : "System";
  };
  const labelFor = (accountId: number) => {
    const a = db.userAccounts.find((x) => x.accountId === accountId)!;
    if (a.accountType === "STAFF") { const st = db.staffAccounts.find((s) => s.accountId === accountId)!; return { name: `${st.firstName} ${st.lastName}`, role: ROLE_LABEL[st.permissionLevel] }; }
    const pa = db.passengerAccounts.find((p) => p.accountId === accountId)!; const p = db.passengers.find((x) => x.passengerId === pa.passengerId)!;
    return { name: `${p.firstName} ${p.lastName}`, role: "Passenger" };
  };
  const catalogs = [
    ["Ports", db.ports.length, "/staff/catalogs/ports"], ["Stateroom types", db.stateroomTypes.length, "/staff/catalogs/stateroom-types"],
    ["Entertainment", db.entertainment.length, "/staff/catalogs/entertainment"], ["Packages", db.packages.length, "/staff/catalogs/packages"],
  ] as const;

  return (
    <div>
      <PageHeader title="Fleet and accounts" context={`The fleet, staff and passenger logins, and catalogs. Today is ${date(TODAY_ISO)}.`} actions={<Button asChild variant="primary"><Link to="/staff/accounts/staff?new=1">New staff account</Link></Button>} />
      <StatRow>
        <Stat label="Ships" value={ships.length} compare={`${locked} locked by a trip, ${ships.length - locked} editable`} />
        <Stat label="Trips on sale" value={onSale} compare={`${drafts} in draft`} />
        <Stat label="Active staff accounts" value={`${activeStaff} of ${staff.length}`} compare={`${staff.length - activeStaff} turned off`} />
        <Stat label="Passenger logins" value={`${paxLogins} of ${db.passengers.length}`} compare={`${mustChange} still on a first password`} />
      </StatRow>

      <div className="mt-8 grid grid-cols-3 gap-6">
        <section className="col-span-2" aria-labelledby="fleet-h">
          <div className="mb-3 flex items-baseline justify-between"><h2 id="fleet-h" className="text-md font-medium text-ink">Fleet</h2><Link to="/staff/ships" className="text-sm text-sea hover:underline">All ships</Link></div>
          <TableFrame>
            <Table>
              <THead><tr><Th>Ship</Th><Th align="right" className="w-20">Cabins</Th><Th align="right" className="w-20">Decks</Th><Th align="right" className="w-20">Venues</Th><Th>Structure</Th><Th><span className="sr-only">Actions</span></Th></tr></THead>
              <TBody>
                {ships.map((s) => {
                  const rooms = db.staterooms.filter((r) => r.shipId === s.shipId);
                  const decks = new Set(rooms.map((r) => r.deckNumber)).size;
                  const by = shipLockedBy(s.shipId);
                  return (
                    <Tr key={s.shipId}>
                      <Td className="font-medium whitespace-nowrap">{s.shipName}</Td>
                      <Td align="right">{rooms.length}</Td>
                      <Td align="right">{decks}</Td>
                      <Td align="right">{db.restaurants.filter((r) => r.shipId === s.shipId).length}</Td>
                      <Td>{by.length ? <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-ink-2"><Lock className="size-3.5" aria-hidden />Locked by {by.length} trip{by.length > 1 ? "s" : ""}</span> : <span className="inline-flex items-center gap-1.5 text-sm text-success"><Unlock className="size-3.5" aria-hidden />Editable</span>}</Td>
                      <Td align="right"><Button asChild size="sm" variant="ghost"><Link to={`/staff/ships/${s.shipId}`}>Open<ArrowRight aria-hidden /></Link></Button></Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </TableFrame>
        </section>

        <section aria-labelledby="cat-h">
          <h2 id="cat-h" className="mb-3 text-md font-medium text-ink">Catalogs</h2>
          <ul className="list-none divide-y divide-rule rounded-md border border-rule bg-surface p-0">
            {catalogs.map(([label, n, to]) => (
              <li key={to}><Link to={to} className="flex h-11 items-center justify-between px-4 text-base text-ink hover:bg-paper-2"><span>{label}</span><span className="text-sm text-muted tabular-nums">{n}</span></Link></li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-8" aria-labelledby="recent-h">
        <div className="mb-3 flex items-baseline justify-between"><h2 id="recent-h" className="text-md font-medium text-ink">Recently created accounts</h2><Link to="/staff/accounts/staff" className="text-sm text-sea hover:underline">Staff accounts</Link></div>
        <TableFrame>
          <Table>
            <THead><tr><Th>Account</Th><Th>Type</Th><Th>Created</Th><Th>Created by</Th><Th>Status</Th></tr></THead>
            <TBody>
              {recent.map((a) => {
                const l = labelFor(a.accountId);
                return (
                  <Tr key={a.accountId}>
                    <Td><span className="font-medium">{l.name}</span><span className="ml-2 font-mono text-xs text-muted">{a.username}</span></Td>
                    <Td>{l.role}</Td>
                    <Td>{date(a.createdDate)}</Td>
                    <Td>{nameOf(a.createdBy)}</Td>
                    <Td>{!a.isActive ? <Tag tone="neutral">Turned off</Tag> : a.mustChangePassword ? <Tag tone="warning">First password</Tag> : <Tag tone="success">Active</Tag>}</Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        </TableFrame>
      </section>
    </div>
  );
}
