// 403, 404 and the placeholder used until each screen is built.
import { Link, useLocation } from "react-router";
import { ShieldAlert, Compass, Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/domain/page-header";
import { Logo } from "@/components/domain/logo";
import { useSession, homeFor } from "@/app/session";
import { ROLE_LABEL, can, type Capability } from "@/lib/rules";
import type { Role } from "@/mock/types";
import type { NavItem } from "@/app/nav";
import { cn } from "@/lib/cn";

const rolesWith = (cap: Capability) => (["ADMIN", "TRIPS_AND_BOOKINGS", "BOOKINGS_ONLY"] as Role[]).filter((r) => can(r, cap)).map((r) => ROLE_LABEL[r]);
const joinOr = (xs: string[]) => (xs.length <= 1 ? xs[0] ?? "" : `${xs.slice(0, -1).join(", ")} or ${xs[xs.length - 1]}`);

/** 403: says what was blocked, which roles can do it, and what to do next. */
export function ForbiddenPage({ what, cap }: { what: string; cap: Capability }) {
  const { session } = useSession();
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 py-16">
      <span className="flex size-10 items-center justify-center rounded-md bg-warning-soft"><ShieldAlert className="size-5 text-ink" aria-hidden /></span>
      <p className="font-mono text-xs text-muted">403, no access</p>
      <h1 className="text-lg font-medium text-ink">{what} needs a different permission level</h1>
      <p className="text-base text-ink-2">
        You are signed in as {session ? ROLE_LABEL[session.role] : "a staff member"}. {what} is available to {joinOr(rolesWith(cap))}. Ask a CARE admin to change your permission level if you need it.
      </p>
      <Button asChild variant="secondary"><Link to={session ? homeFor(session.role) : "/"}>Back to your dashboard</Link></Button>
    </div>
  );
}

/** 404 inside a shell or on its own (public). */
export function NotFoundPage({ standalone }: { standalone?: boolean }) {
  const loc = useLocation();
  const { session } = useSession();
  const body = (
    <div className={cn("flex max-w-xl flex-col items-start gap-4", standalone ? "" : "mx-auto py-16")}>
      <span className="flex size-10 items-center justify-center rounded-md bg-paper-3"><Compass className="size-5 text-ink-2" aria-hidden /></span>
      <p className="font-mono text-xs text-muted">404, page not found</p>
      <h1 className={cn(standalone ? "font-display text-h2" : "text-lg font-medium", "text-ink")}>Nothing is charted at this address</h1>
      <p className="text-base text-ink-2">There is no page at <code className="rounded-xs bg-paper-3 px-1.5 py-0.5 font-mono text-sm text-ink">{loc.pathname}</code>. It may have moved, or the link has a typo.</p>
      <div className="flex gap-2">
        <Button asChild variant="primary"><Link to={session ? homeFor(session.role) : "/"}>{session ? "Back to your dashboard" : "Back to the home page"}</Link></Button>
        {!session ? <Button asChild variant="ghost"><Link to="/login">Sign in</Link></Button> : null}
      </div>
    </div>
  );
  if (!standalone) return body;
  return (
    <div className="flex min-h-dvh flex-col bg-harbor">
      <header className="mx-auto flex h-16 w-full max-w-site items-center px-10"><Link to="/" aria-label="CARE Cruise home"><Logo size="sm" /></Link></header>
      <main className="mx-auto flex w-full max-w-site flex-1 items-center px-10 pb-24">{body}</main>
    </div>
  );
}

/** Placeholder for a screen that a later phase builds. Lists what it will do so reviewers see the plan in context. */
export function ComingSoon({ item, portal }: { item: NavItem; portal?: boolean }) {
  const { session } = useSession();
  // The staff dashboard differs by role: admin overview in Phase 6, booking desk overview in Phase 8.
  const phase = item.to === "/staff" && session && session.role !== "ADMIN" ? 8 : item.phase;
  return (
    <div>
      {portal ? <h1 className="font-display text-h2 text-ink">{item.label}</h1> : <PageHeader title={item.label} />}
      <div className={cn("mt-6 flex items-start gap-4 rounded-md border border-dashed border-rule-strong px-6 py-6", portal ? "bg-surface" : "")}>
        <Construction className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
        <div>
          <p className="text-md font-medium text-ink">Built in Phase {phase}</p>
          <p className="mt-1 text-base text-ink-2">This screen will:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-base text-ink-2">{item.will.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}
