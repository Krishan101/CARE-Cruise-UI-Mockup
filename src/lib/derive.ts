// Values the app computes and never stores (handoff section 8).
import * as db from "@/mock/data";
import type { TripSegment } from "@/mock/types";
import { money, plural } from "@/lib/format";

const day = (iso: string) => iso.slice(0, 10);
const diffDays = (a: string, b: string) => Math.round((Date.parse(day(b)) - Date.parse(day(a))) / 86_400_000);

/** Age in whole years on a given date (default: today). */
export function ageOn(dob: string, onDate: string = db.TODAY): number {
  const [y, m, d] = dob.split("-").map(Number);
  const [Y, M, D] = onDate.slice(0, 10).split("-").map(Number);
  return Y - y - (M < m || (M === m && D < d) ? 1 : 0);
}

export function segmentsOf(tripId: number): TripSegment[] {
  return db.tripSegments.filter((s) => s.tripId === tripId).sort((a, b) => a.segmentSequence - b.segmentSequence);
}

export interface TripSummary {
  startPortId?: number; endPortId?: number; startDate?: string; endDate?: string; nights: number; portCalls: number;
}
/** Start port, end port, dates and nights, derived from the ordered segments. */
export function summarizeSegments(segs: TripSegment[]): TripSummary {
  const s = [...segs].sort((a, b) => a.segmentSequence - b.segmentSequence);
  if (s.length === 0) return { nights: 0, portCalls: 0 };
  const first = s[0], last = s[s.length - 1];
  const startDate = first.departureDatetime ?? first.arrivalDatetime;
  const endDate = last.arrivalDatetime ?? last.departureDatetime;
  return {
    startPortId: first.portId, endPortId: last.portId, startDate, endDate,
    nights: startDate && endDate ? Math.max(0, diffDays(startDate, endDate)) : 0,
    portCalls: s.length,
  };
}
export const tripSummary = (tripId: number) => summarizeSegments(segmentsOf(tripId));

export const portName = (portId?: number) => db.ports.find((p) => p.portId === portId)?.city ?? "Unknown port";
export const ship = (shipId: number) => db.ships.find((s) => s.shipId === shipId)!;
export const stateroom = (id: number) => db.staterooms.find((s) => s.stateroomId === id)!;
export const stateroomType = (id: number) => db.stateroomTypes.find((t) => t.stateroomTypeId === id)!;
export const passenger = (id: number) => db.passengers.find((p) => p.passengerId === id)!;
export const fullName = (id: number) => { const p = passenger(id); return `${p.firstName} ${p.lastName}`; };

export interface StatementLine { kind: "cabin" | "surcharge" | "package" | "entertainment" | "payment" | "refund"; label: string; detail?: string; amount: number }
/**
 * Group statement (handoff section 8):
 * Σ(cabin base × nights) + Σ(surcharge × guests 5+ × nights) + Σ(package charges) + Σ(entertainment fees) − Σ(payments)
 * Refunds (UI assumption) add back. Cancelled bookings are excluded.
 */
export function groupStatement(groupId: number) {
  const group = db.guestGroups.find((g) => g.groupId === groupId)!;
  const { nights, startDate } = tripSummary(group.tripId);
  const tripStart = startDate ?? db.TODAY;
  const lines: StatementLine[] = [];
  const active = group.status === "ACTIVE";

  for (const b of db.stateroomBookings.filter((b) => b.groupId === groupId && b.status === "ACTIVE")) {
    const price = db.tripStaterooms.find((p) => p.tripId === b.tripId && p.stateroomId === b.stateroomId)!;
    const room = stateroom(b.stateroomId);
    lines.push({ kind: "cabin", label: `Cabin ${room.cabinNumber}, ${stateroomType(room.stateroomTypeId).typeName}`, detail: `${plural(nights, "night")} × ${money(price.pricePerNightUsd)}`, amount: price.pricePerNightUsd * nights });
    if (price.extraPricePerPaxNight) {
      const pax = db.cabinOccupancy.filter((o) => o.tripId === b.tripId && o.stateroomId === b.stateroomId && ageOn(passenger(o.passengerId).dateOfBirth, tripStart) >= 5).length;
      if (pax) lines.push({ kind: "surcharge", label: `Guest surcharge, cabin ${room.cabinNumber}`, detail: `${plural(pax, "guest")} × ${plural(nights, "night")} × ${money(price.extraPricePerPaxNight)}`, amount: price.extraPricePerPaxNight * pax * nights });
    }
  }
  const memberIds = db.groupMembers.filter((m) => m.groupId === groupId).map((m) => m.passengerId);
  for (const pp of db.passengerPackages.filter((p) => active && p.tripId === group.tripId && memberIds.includes(p.passengerId))) {
    const pkg = db.packages.find((p) => p.packageId === pp.packageId)!;
    const amount = pkg.pricingUnit === "PER_NIGHT" ? pkg.priceUsd * nights : pkg.priceUsd;
    lines.push({ kind: "package", label: `${pkg.packageName}, ${fullName(pp.passengerId)}`, detail: pkg.pricingUnit === "PER_NIGHT" ? `${plural(nights, "night")} × ${money(pkg.priceUsd)}` : "Per trip", amount });
  }
  for (const r of db.entReservations.filter((r) => active && r.groupId === groupId)) {
    const ent = db.entertainment.find((e) => e.entertainmentId === r.entertainmentId)!;
    for (const g of db.entReservationGuests.filter((g) => g.reservationId === r.reservationId && g.feeAppliedUsd)) {
      lines.push({ kind: "entertainment", label: `${ent.entertainmentName}, ${fullName(g.passengerId)}`, amount: g.feeAppliedUsd! });
    }
  }
  for (const p of db.payments.filter((p) => p.groupId === groupId)) {
    lines.push({ kind: p.paymentType === "REFUND" ? "refund" : "payment", label: `${p.paymentType === "REFUND" ? "Refund" : "Payment"}, ${p.paymentMethod.toLowerCase()}`, detail: p.paymentDate, amount: p.paymentType === "REFUND" ? p.amountUsd : -p.amountUsd });
  }
  const charges = lines.filter((l) => l.amount > 0 && l.kind !== "refund").reduce((a, l) => a + l.amount, 0);
  const paid = -lines.filter((l) => l.kind === "payment").reduce((a, l) => a + l.amount, 0);
  const refunded = lines.filter((l) => l.kind === "refund").reduce((a, l) => a + l.amount, 0);
  return { lines, charges, paid, refunded, balance: charges - paid + refunded, nights };
}
