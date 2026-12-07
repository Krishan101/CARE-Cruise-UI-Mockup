// Which voyage the passenger portal is showing. A passenger can be in one group per trip, so the trip also fixes
// the group. Soonest voyage first; the choice is remembered for the browser tab.
import * as React from "react";
import * as db from "@/mock/data";
import type { GuestGroup, Trip } from "@/mock/types";
import { tripSummary } from "@/lib/derive";
import { useDb } from "@/mock/store";

export interface MyVoyage { trip: Trip; group: GuestGroup; startDate?: string }
interface Ctx { voyages: MyVoyage[]; current?: MyVoyage; choose: (tripId: number) => void }
const PortalTripContext = React.createContext<Ctx | null>(null);
const KEY = "care.portal.trip";

export function voyagesFor(passengerId: number): MyVoyage[] {
  const groupIds = db.groupMembers.filter((m) => m.passengerId === passengerId).map((m) => m.groupId);
  return db.guestGroups
    .filter((g) => groupIds.includes(g.groupId) && g.status === "ACTIVE")
    .map((g) => ({ trip: db.trips.find((t) => t.tripId === g.tripId)!, group: g, startDate: tripSummary(g.tripId).startDate }))
    .filter((v) => v.trip.status !== "CANCELLED")
    .sort((a, b) => (a.startDate ?? "").localeCompare(b.startDate ?? ""));
}

export function PortalTripProvider({ passengerId, children }: { passengerId: number; children: React.ReactNode }) {
  useDb();
  const voyages = voyagesFor(passengerId);
  const [chosen, setChosen] = React.useState<number | undefined>(() => { try { const v = sessionStorage.getItem(KEY); return v ? Number(v) : undefined; } catch { return undefined; } });
  const current = voyages.find((v) => v.trip.tripId === chosen) ?? voyages[0];
  const choose = (tripId: number) => { setChosen(tripId); try { sessionStorage.setItem(KEY, String(tripId)); } catch { /* storage unavailable */ } };
  return <PortalTripContext.Provider value={{ voyages, current, choose }}>{children}</PortalTripContext.Provider>;
}

export function usePortalTrip() {
  const c = React.useContext(PortalTripContext);
  if (!c) throw new Error("usePortalTrip outside PortalTripProvider");
  return c;
}
