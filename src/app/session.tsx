// Mock session for the mockup. The real app resolves the account server-side (handoff section 4).
// Stored in sessionStorage so a refresh keeps you signed in; wrapped in try/catch because storage can throw.
import * as React from "react";
import * as db from "@/mock/data";
import type { Role } from "@/mock/types";

export interface Session { accountId: number; username: string; role: Role; displayName: string; passengerId?: number; mustChangePassword: boolean }

const KEY = "care.session";
function read(): Session | null { try { const v = sessionStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch { return null; } }
function write(s: Session | null) { try { s ? sessionStorage.setItem(KEY, JSON.stringify(s)) : sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ } }

/** Resolve a login. Username is the staff username or, for passengers, their email (or account username). */
export function resolveAccount(login: string): Session | { error: "unknown" | "inactive" } {
  const id = login.trim().toLowerCase();
  const pax = db.passengers.find((p) => p.email.toLowerCase() === id);
  const acct = db.userAccounts.find((a) => a.username.toLowerCase() === id)
    ?? (pax ? db.userAccounts.find((a) => db.passengerAccounts.some((pa) => pa.accountId === a.accountId && pa.passengerId === pax.passengerId)) : undefined);
  if (!acct) return { error: "unknown" };
  if (!acct.isActive) return { error: "inactive" };
  if (acct.accountType === "STAFF") {
    const st = db.staffAccounts.find((s) => s.accountId === acct.accountId)!;
    return { accountId: acct.accountId, username: acct.username, role: st.permissionLevel, displayName: `${st.firstName} ${st.lastName}`, mustChangePassword: acct.mustChangePassword };
  }
  const pa = db.passengerAccounts.find((p) => p.accountId === acct.accountId)!;
  const p = db.passengers.find((x) => x.passengerId === pa.passengerId)!;
  return { accountId: acct.accountId, username: p.email, role: "PASSENGER", displayName: `${p.firstName} ${p.lastName}`, passengerId: p.passengerId, mustChangePassword: acct.mustChangePassword };
}

interface Ctx { session: Session | null; signIn: (s: Session) => void; signOut: () => void; update: (patch: Partial<Session>) => void }
const SessionContext = React.createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<Session | null>(read);
  const value = React.useMemo<Ctx>(() => ({
    session,
    signIn: (s) => { write(s); setSession(s); },
    signOut: () => { write(null); setSession(null); },
    update: (patch) => setSession((s) => { const n = s ? { ...s, ...patch } : s; write(n); return n; }),
  }), [session]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
export function useSession() {
  const c = React.useContext(SessionContext);
  if (!c) throw new Error("useSession outside SessionProvider");
  return c;
}
/** Where each role lands after sign-in. Screens arrive in Phases 5 to 9. */
export const homeFor = (role: Role) => (role === "PASSENGER" ? "/portal" : role === "ADMIN" ? "/admin" : role === "TRIPS_AND_BOOKINGS" ? "/planner" : "/bookings");
