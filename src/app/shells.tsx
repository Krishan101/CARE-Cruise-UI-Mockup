// App shells (Phase 5). Staff: collapsible sidebar filtered by role, top bar with breadcrumb, command menu and
// account menu. Passenger portal: top navigation on harbor white. Both carry the mockup-only role switcher.
import * as React from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { Check, ChevronDown, KeyRound, LogOut, PanelLeftClose, PanelLeftOpen, Search, Eye } from "lucide-react";
import { Logo, Mark } from "@/components/domain/logo";
import { Kbd } from "@/components/ui/misc";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger, Tooltip } from "@/components/ui/overlay";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ChangePasswordDialog } from "@/components/domain/change-password-dialog";
import { can, ROLE_LABEL } from "@/lib/rules";
import { cn } from "@/lib/cn";
import { tripSummary } from "@/lib/derive";
import { dateRange } from "@/lib/format";
import { homeFor, resolveAccount, useSession, type Session } from "./session";
import { itemFor, portalNav, staffNav, type NavItem } from "./nav";
import { PortalTripProvider, usePortalTrip } from "./portal-trip";
import * as db from "@/mock/data";

/** Name of the record a detail route shows, for the last breadcrumb step. */
function recordName(path: string): string | undefined {
  const [, kind, id] = path.match(/^\/staff\/(groups|ships|trips)\/([^/]+)/) ?? [];
  if (!kind) return undefined;
  if (kind === "trips" && id === "new") return "New trip";
  const n = Number(id);
  if (kind === "groups") return db.guestGroups.find((g) => g.groupId === n)?.groupName;
  if (kind === "ships") return db.ships.find((x) => x.shipId === n)?.shipName;
  return db.trips.find((t) => t.tripId === n)?.tripName;
}

// ---------------- shared pieces ----------------
const initials = (name: string) => name.split(" ").map((p) => p[0]).slice(0, 2).join("");

function AccountMenu({ tone = "light" }: { tone?: "light" }) {
  const { session, signOut } = useSession();
  const nav = useNavigate();
  const [pwOpen, setPwOpen] = React.useState(false);
  if (!session) return null;
  return (
    <>
      <Menu>
        <MenuTrigger asChild>
          <button type="button" className={cn("flex h-9 shrink-0 items-center gap-2.5 rounded-sm pr-2 pl-1 whitespace-nowrap transition-colors duration-(--dur-short) hover:bg-paper-2", tone)}>
            <span className="flex size-7 items-center justify-center rounded-full bg-navy-700 text-xs font-medium text-white" aria-hidden>{initials(session.displayName)}</span>
            <span className="text-left leading-tight">
              <span className="block text-sm font-medium text-ink">{session.displayName}</span>
              <span className="block text-xs text-muted">{ROLE_LABEL[session.role]}</span>
            </span>
            <ChevronDown className="size-4 text-muted" aria-hidden />
          </button>
        </MenuTrigger>
        <MenuContent className="w-60">
          <MenuLabel>Signed in as {session.username}</MenuLabel>
          <MenuItem onSelect={() => setPwOpen(true)}><KeyRound />Change password</MenuItem>
          <MenuSeparator />
          <MenuItem onSelect={() => { signOut(); nav("/login"); }}><LogOut />Sign out</MenuItem>
        </MenuContent>
      </Menu>
      <ChangePasswordDialog open={pwOpen} onOpenChange={setPwOpen} username={session.username} />
    </>
  );
}

/** Mockup-only control: switch to a demo account of another role without signing out. Not part of the real app. */
const demoAccounts = ["maya.brooks", "daniel.ortiz", "priya.raman", "anika.patel@example.com"];
export function RoleSwitcher() {
  const { session, signIn } = useSession();
  const nav = useNavigate();
  if (!session) return null;
  return (
    <Menu>
      <MenuTrigger asChild>
        <button type="button" className="flex h-8 shrink-0 items-center gap-2 rounded-full border border-dashed border-rule-strong px-3 text-sm whitespace-nowrap text-ink-2 transition-colors duration-(--dur-short) hover:bg-paper-2 hover:text-ink">
          <Eye className="size-4 text-muted" aria-hidden />Mockup: view as {ROLE_LABEL[session.role]}<ChevronDown className="size-3.5 text-muted" aria-hidden />
        </button>
      </MenuTrigger>
      <MenuContent className="w-64">
        <MenuLabel>Switch demo account (mockup only)</MenuLabel>
        {demoAccounts.map((login) => {
          const r = resolveAccount(login) as Session;
          return (
            <MenuItem key={login} onSelect={() => { signIn({ ...r, mustChangePassword: false }); nav(homeFor(r.role)); }} className={cn(r.accountId === session.accountId && "bg-paper-2")}>
              <span className="flex flex-col leading-tight"><span>{ROLE_LABEL[r.role]}</span><span className="text-xs text-muted">{r.displayName}</span></span>
            </MenuItem>
          );
        })}
      </MenuContent>
    </Menu>
  );
}

// ---------------- command menu (⌘K) ----------------
function CommandMenu({ open, onOpenChange, items }: { open: boolean; onOpenChange: (o: boolean) => void; items: NavItem[] }) {
  const nav = useNavigate();
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const results = items.filter((i) => i.label.toLowerCase().includes(q.trim().toLowerCase()));
  React.useEffect(() => { if (open) { setQ(""); setActive(0); } }, [open]);
  React.useEffect(() => setActive(0), [q]);
  const go = (i: NavItem) => { onOpenChange(false); nav(i.to); };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-32 max-w-sheet translate-y-0 p-0">
        <DialogTitle className="sr-only">Jump to a screen</DialogTitle>
        <div className="flex items-center gap-2.5 border-b border-rule px-4">
          <Search className="size-4 text-muted" aria-hidden />
          <input
            autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Jump to a screen"
            role="combobox" aria-expanded aria-controls="cmd-list" aria-activedescendant={results[active] ? `cmd-${active}` : undefined}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              if (e.key === "Enter" && results[active]) go(results[active]);
            }}
            className="h-12 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
          />
        </div>
        <ul id="cmd-list" role="listbox" className="max-h-84 list-none overflow-y-auto p-1.5">
          {results.length === 0 ? <li className="px-3 py-6 text-center text-sm text-muted">No screen matches "{q}"</li> : null}
          {results.map((i, n) => (
            <li key={i.to} id={`cmd-${n}`} role="option" aria-selected={n === active}
              onMouseMove={() => setActive(n)} onClick={() => go(i)}
              className={cn("flex h-9 cursor-pointer items-center gap-3 rounded-xs px-3 text-base text-ink", n === active && "bg-paper-2")}>
              <i.icon className="size-4 text-muted" aria-hidden />{i.label}
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

// ---------------- staff shell ----------------
const COLLAPSE_KEY = "care.sidebar.collapsed";
const readCollapsed = () => { try { return localStorage.getItem(COLLAPSE_KEY) === "1"; } catch { return false; } };

export function StaffShell() {
  const { session } = useSession();
  const loc = useLocation();
  const [collapsed, setCollapsed] = React.useState(readCollapsed);
  const [cmd, setCmd] = React.useState(false);
  React.useEffect(() => { try { localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0"); } catch { /* ignore */ } }, [collapsed]);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmd((o) => !o); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  if (!session) return null;
  const sections = staffNav.map((s) => ({ ...s, items: s.items.filter((i) => !i.cap || can(session.role, i.cap)) })).filter((s) => s.items.length);
  const allowed = sections.flatMap((s) => s.items);
  const current = itemFor(loc.pathname);
  const section = staffNav.find((s) => current && s.items.includes(current))?.title;
  const detail = recordName(loc.pathname);

  return (
    // --shell-left lets full-width fixed bars (the booking wizard’s action bar) start at the sidebar’s edge
    <div className="flex min-h-dvh bg-paper" style={{ "--shell-left": collapsed ? "var(--sidebar-w-collapsed)" : "var(--sidebar-w)" } as React.CSSProperties}>
      <aside className={cn("sticky top-0 flex h-dvh shrink-0 flex-col border-r border-rule bg-paper-2",
        collapsed ? "w-(--sidebar-w-collapsed)" : "w-(--sidebar-w)")} aria-label="Staff navigation">
        <div className={cn("flex h-14 shrink-0 items-center border-b border-rule", collapsed ? "justify-center" : "px-4")}>
          <Link to="/staff">{collapsed ? <Mark className="size-7 text-navy-900" title="CARE Cruise" /> : <Logo size="sm" />}<span className="sr-only">, staff home</span></Link>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 py-3">
          {sections.map((s, si) => (
            <div key={si} className={cn(si > 0 && "mt-4")}>
              {s.title ? (collapsed ? <div className="mx-2 mb-2 h-px bg-rule" aria-hidden /> : <p className="mb-2 px-2.5 text-xs text-muted">{s.title}</p>) : null}
              <ul className="flex list-none flex-col gap-0.5 p-0">
                {s.items.map((i) => {
                  const isActive = current?.to === i.to;
                  const link = (
                    <Link to={i.to} aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex h-8 items-center gap-2.5 rounded-sm text-base transition-colors duration-(--dur-short)",
                        collapsed ? "justify-center" : "px-2.5",
                        isActive ? "bg-surface font-medium text-ink shadow-card" : "text-ink-2 hover:bg-paper-3 hover:text-ink",
                      )}>
                      <i.icon className={cn("size-4.5 shrink-0", isActive ? "text-sea" : "text-muted")} aria-hidden />
                      <span className={cn(collapsed && "sr-only")}>{i.label}</span>
                    </Link>
                  );
                  return <li key={i.to}>{collapsed ? <Tooltip content={i.label} side="right">{link}</Tooltip> : link}</li>;
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-rule p-2">
          <button type="button" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn("flex h-9 w-full items-center gap-2.5 rounded-sm text-base text-ink-2 hover:bg-paper-3 hover:text-ink", collapsed ? "justify-center" : "px-2.5")}>
            {collapsed ? <PanelLeftOpen className="size-4.5 text-muted" aria-hidden /> : <><PanelLeftClose className="size-4.5 text-muted" aria-hidden />Collapse</>}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-(--z-sticky-nav) flex h-14 shrink-0 items-center gap-4 border-b border-rule bg-surface px-8">
          <nav aria-label="Breadcrumb" className="min-w-0 truncate text-base">
            {section && !(detail && section === current?.label) ? <span className="text-muted">{section}<span className="px-2" aria-hidden>/</span></span> : null}
            {detail && current ? (
              <><Link to={current.to} className="text-muted hover:text-ink hover:underline">{current.label}</Link><span className="px-2 text-muted" aria-hidden>/</span><span className="font-medium text-ink" aria-current="page">{detail}</span></>
            ) : <span className="font-medium text-ink" aria-current="page">{current?.label ?? "Not found"}</span>}
          </nav>
          <button type="button" onClick={() => setCmd(true)} className="ml-auto flex h-9 w-56 shrink-0 items-center gap-2.5 rounded-sm border border-rule-strong bg-surface px-3 text-base text-muted transition-colors duration-(--dur-short) hover:border-ink-2">
            <Search className="size-4" aria-hidden />Jump to a screen<span className="ml-auto flex gap-1"><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
          </button>
          <RoleSwitcher />
          <AccountMenu />
        </header>
        <main className="mx-auto w-full max-w-app flex-1 px-8 py-8">
          <Outlet />
        </main>
      </div>
      <CommandMenu open={cmd} onOpenChange={setCmd} items={allowed} />
    </div>
  );
}

// ---------------- passenger portal shell ----------------
export function PortalShell() {
  const { session } = useSession();
  if (!session?.passengerId) return null;
  return <PortalTripProvider passengerId={session.passengerId}><PortalFrame /></PortalTripProvider>;
}

function PortalFrame() {
  const { voyages, current, choose } = usePortalTrip();
  const t = current ? tripSummary(current.trip.tripId) : undefined;
  return (
    <div className="flex min-h-dvh flex-col bg-harbor">
      <header className="sticky top-0 z-(--z-sticky-nav) border-b border-rule bg-harbor">
        <div className="mx-auto flex h-16 max-w-site items-center gap-8 px-10">
          <Link to="/portal"><Logo size="sm" /><span className="sr-only">, my voyage</span></Link>
          {current ? (
            voyages.length > 1 ? (
              <Menu>
                <MenuTrigger asChild><button type="button" className="flex items-center gap-1.5 rounded-sm px-2 py-1 text-sm text-ink-2 hover:bg-paper-2 hover:text-ink">{current.trip.tripName}, {dateRange(t?.startDate, t?.endDate)}<ChevronDown className="size-3.5" aria-hidden /></button></MenuTrigger>
                <MenuContent align="start">
                  <MenuLabel>Your voyages</MenuLabel>
                  {voyages.map((v) => { const s = tripSummary(v.trip.tripId); return (
                    <MenuItem key={v.trip.tripId} onSelect={() => choose(v.trip.tripId)}>
                      <span className="flex w-full items-center justify-between gap-6"><span>{v.trip.tripName}<span className="block text-xs text-muted">{dateRange(s.startDate, s.endDate)}</span></span>{v.trip.tripId === current.trip.tripId ? <Check className="size-4 text-sea" aria-hidden /> : null}</span>
                    </MenuItem>
                  ); })}
                </MenuContent>
              </Menu>
            ) : <span className="px-2 text-sm text-ink-2">{current.trip.tripName}, {dateRange(t?.startDate, t?.endDate)}</span>
          ) : null}
          <div className="ml-auto flex items-center gap-4"><RoleSwitcher /><AccountMenu /></div>
        </div>
        <nav aria-label="Portal" className="mx-auto flex max-w-site gap-6 px-10">
          {portalNav.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.to === "/portal"}
              className={({ isActive }) => cn("relative -mb-px flex h-11 items-center gap-2 border-b-2 text-base transition-colors duration-(--dur-short)",
                isActive ? "border-brass-ink text-ink" : "border-transparent text-ink-2 hover:text-ink")}>
              <i.icon className="size-4 text-muted" aria-hidden />{i.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-site flex-1 px-10 py-12"><Outlet /></main>
      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-site items-center justify-between px-10 py-6 text-sm text-muted">
          <span>Questions about your booking? Your CARE agent can help.</span>
          <Link to="/" className="hover:text-ink">CARE Cruise home</Link>
        </div>
      </footer>
    </div>
  );
}
