// Business rules the app must enforce (handoff section 7). Each returns null when OK, or a user-facing message.
// Messages follow design.md copy rules: what happened, and what to do.
import * as db from "@/mock/data";
import type { Location, TripSegment, Role } from "@/mock/types";
import { ageOn, passenger, stateroom, stateroomType, summarizeSegments, tripSummary, fullName } from "./derive";

export type RuleResult = string | null;

/** Rule 1: a passenger belongs to one group per trip. */
export function oneGroupPerTrip(passengerId: number, tripId: number, exceptGroupId?: number): RuleResult {
  const clash = db.groupMembers.find((m) => {
    if (m.passengerId !== passengerId || m.groupId === exceptGroupId) return false;
    const g = db.guestGroups.find((g) => g.groupId === m.groupId);
    return g?.tripId === tripId && g.status === "ACTIVE";
  });
  if (!clash) return null;
  const g = db.guestGroups.find((g) => g.groupId === clash.groupId)!;
  return `${fullName(passengerId)} is already in ${g.groupName} on this trip. Remove them from that group first.`;
}

/** Rule 2: guests aged 5+ in a cabin cannot exceed the cabin type’s beds. Age at trip start. */
export function bedsAvailable(tripId: number, stateroomId: number, passengerIds: number[]): RuleResult {
  const start = tripSummary(tripId).startDate ?? db.TODAY;
  const beds = stateroomType(stateroom(stateroomId).stateroomTypeId).numBeds;
  const needBeds = passengerIds.filter((id) => ageOn(passenger(id).dateOfBirth, start) >= 5).length;
  if (needBeds <= beds) return null;
  return `This cabin sleeps ${beds} guest${beds === 1 ? "" : "s"} aged 5 or over. Move one guest to another cabin or book a larger cabin.`;
}

/** Rule 3: no two trips on the same ship with overlapping dates. */
export function noShipOverlap(shipId: number, segs: TripSegment[], exceptTripId?: number): RuleResult {
  const a = summarizeSegments(segs);
  if (!a.startDate || !a.endDate) return null;
  for (const t of db.trips.filter((t) => t.shipId === shipId && t.tripId !== exceptTripId && t.status !== "CANCELLED")) {
    const b = tripSummary(t.tripId);
    if (b.startDate && b.endDate && a.startDate < b.endDate && b.startDate < a.endDate) {
      return `This ship is already sailing ${t.tripName} during these dates. Pick other dates or another ship.`;
    }
  }
  return null;
}

/** Rule 4: a booked cabin must belong to the trip’s ship. */
export function cabinOnTripShip(tripId: number, stateroomId: number): RuleResult {
  const trip = db.trips.find((t) => t.tripId === tripId)!;
  return stateroom(stateroomId).shipId === trip.shipId ? null : "This cabin is on a different ship. Choose a cabin from this trip’s ship.";
}

/** Rule 5: a ship’s structure is locked once it has any trip. */
export function shipLockedBy(shipId: number) {
  return db.trips.filter((t) => t.shipId === shipId);
}
export const isShipLocked = (shipId: number) => shipLockedBy(shipId).length > 0;

/** Rule 6: package age eligibility at trip start (5+ for all packages, MIN_AGE when set). */
export function packageEligible(passengerId: number, packageId: number, tripId: number): RuleResult {
  const start = tripSummary(tripId).startDate ?? db.TODAY;
  const pkg = db.packages.find((p) => p.packageId === packageId)!;
  const min = Math.max(5, pkg.minAge ?? 0);
  const age = ageOn(passenger(passengerId).dateOfBirth, start);
  return age >= min ? null : `Under ${min} on ${new Date(start).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
}

/** Entertainment minimum age (catalog MIN_AGE) at trip start. */
export function entertainmentEligible(passengerId: number, entertainmentId: number, tripId: number): RuleResult {
  const start = tripSummary(tripId).startDate ?? db.TODAY;
  const ent = db.entertainment.find((e) => e.entertainmentId === entertainmentId)!;
  if (!ent.minAge) return null;
  return ageOn(passenger(passengerId).dateOfBirth, start) >= ent.minAge ? null : `Under ${ent.minAge}`;
}

/** Rule 7: a cabin occupant must be a member of the booking’s group. */
export function occupantInGroup(tripId: number, stateroomId: number, passengerId: number): RuleResult {
  const b = db.stateroomBookings.find((b) => b.tripId === tripId && b.stateroomId === stateroomId && b.status === "ACTIVE");
  if (!b) return "This cabin is not booked on this trip.";
  return db.groupMembers.some((m) => m.groupId === b.groupId && m.passengerId === passengerId) ? null : `${fullName(passengerId)} is not in the group that booked this cabin.`;
}

/** Rule 8: location prices ascend FORWARD < AFTER < LEFT < RIGHT (guidance, so a warning). */
export const LOCATION_ORDER: Location[] = ["FORWARD", "AFTER", "LEFT", "RIGHT"];
export function locationOrderWarning(avgByLocation: Partial<Record<Location, number>>): RuleResult {
  let prev = -Infinity, prevLoc = "";
  for (const loc of LOCATION_ORDER) {
    const v = avgByLocation[loc];
    if (v == null) continue;
    if (v < prev) return `${cap(loc)} cabins are priced below ${cap(prevLoc)}. Prices usually rise forward, after, left, right.`;
    prev = v; prevLoc = loc;
  }
  return null;
}
const cap = (s: string) => s[0] + s.slice(1).toLowerCase();

/** Itinerary time order (also a DDL CHECK): departure after arrival; each call after the previous one. */
export function segmentTimeErrors(segs: TripSegment[]): Record<number, string> {
  const errs: Record<number, string> = {};
  const s = [...segs].sort((a, b) => a.segmentSequence - b.segmentSequence);
  s.forEach((seg, i) => {
    if (seg.arrivalDatetime && seg.departureDatetime && seg.departureDatetime <= seg.arrivalDatetime) errs[seg.segmentSequence] = "Departure must be after arrival.";
    const prev = s[i - 1];
    const prevOut = prev?.departureDatetime;
    if (prevOut && seg.arrivalDatetime && seg.arrivalDatetime <= prevOut) errs[seg.segmentSequence] = "Arrival must be after the previous port’s departure.";
  });
  return errs;
}

/** Rule 9: permissions by role (handoff section 4). */
export type Capability =
  | "manageStaff" | "manageCatalogs" | "manageShips" | "manageTrips" | "priceCabins"
  | "managePassengers" | "book" | "sellPackages" | "checkIn" | "recordPayments" | "portal";
const CAPS: Record<Role, Capability[]> = {
  ADMIN: ["manageStaff", "manageCatalogs", "manageShips", "manageTrips", "priceCabins", "managePassengers", "book", "sellPackages", "checkIn", "recordPayments"],
  TRIPS_AND_BOOKINGS: ["manageTrips", "priceCabins", "managePassengers", "book", "sellPackages", "checkIn", "recordPayments"],
  BOOKINGS_ONLY: ["managePassengers", "book", "sellPackages", "checkIn", "recordPayments"],
  PASSENGER: ["portal"],
};
export const can = (role: Role, cap: Capability) => CAPS[role].includes(cap);
export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Admin", TRIPS_AND_BOOKINGS: "Trips and bookings", BOOKINGS_ONLY: "Bookings only", PASSENGER: "Passenger",
};
