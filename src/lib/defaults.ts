// The default ship layout from the business case, used to seed a new ship (handoff section 5.2).
// The admin can then add, remove or adjust anything until the ship has its first trip.
import * as db from "@/mock/data";
import { nextId } from "@/mock/store";
import type { Stateroom, EntertainmentUnit, Restaurant } from "@/mock/types";

export const DEFAULT_DECKS = [7, 8, 9, 10];

export function defaultCabins(shipId: number): Stateroom[] {
  let sid = nextId(db.staterooms, "stateroomId");
  const out: Stateroom[] = [];
  for (const deck of DEFAULT_DECKS) {
    let n = 1;
    for (const [loc, count] of db.layout) {
      for (let i = 0; i < count; i++) out.push({ stateroomId: sid++, shipId, stateroomTypeId: db.typeFor(deck, loc, i), location: loc, deckNumber: deck, cabinNumber: `${deck}${String(n++).padStart(3, "0")}` });
    }
  }
  return out;
}

export function defaultUnits(shipId: number): EntertainmentUnit[] {
  // Copy the reference ship's placements
  return db.entertainmentUnits.filter((u) => u.shipId === 1).map((u) => ({ ...u, shipId }));
}

export function defaultRestaurants(shipId: number): Restaurant[] {
  let rid = nextId(db.restaurants, "restaurantId");
  return db.restaurants.filter((r) => r.shipId === 1).map((r) => ({ ...r, shipId, restaurantId: rid++ }));
}
