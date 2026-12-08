// PROVISIONAL mock data, shaped exactly like the AK_ schema.
// Built from the handoff doc while the Part 1 sample SQL is pending (Phase 2).
// Replace this file’s contents with the converted SQL rows later; every screen reads from here.
import type * as T from "./types";

export const TODAY = "2026-12-07";

export const ships: T.Ship[] = [
  { shipId: 1, shipName: "CARE Meridian" },
  { shipId: 2, shipName: "CARE Halcyon" },
  { shipId: 3, shipName: "CARE Northstar" }, // no trips yet, structure still editable
];

export const ports: T.Port[] = [
  { portId: 1, portName: "PortMiami", streetAddress: "1015 N America Way", city: "Miami", state: "FL", country: "USA", postalCode: "33132", nearestAirportName: "Miami International (MIA)", numParkingSpots: 3200 },
  { portId: 2, portName: "Nassau Cruise Port", streetAddress: "Prince George Wharf", city: "Nassau", country: "Bahamas", nearestAirportName: "Lynden Pindling International (NAS)", numParkingSpots: 0 },
  { portId: 3, portName: "Puerta Maya", streetAddress: "Carretera Costera Sur km 4.5", city: "Cozumel", state: "Quintana Roo", country: "Mexico", postalCode: "77600", nearestAirportName: "Cozumel International (CZM)", numParkingSpots: 150 },
  { portId: 4, portName: "Costa Maya Port", streetAddress: "Carretera Mahahual km 1", city: "Mahahual", state: "Quintana Roo", country: "Mexico", nearestAirportName: "Chetumal International (CTM)", numParkingSpots: 80 },
  { portId: 5, portName: "Mahogany Bay", streetAddress: "Dixon Cove", city: "Roatán", country: "Honduras", nearestAirportName: "Juan Manuel Gálvez International (RTB)", numParkingSpots: 60 },
  { portId: 6, portName: "Key West Mallory Square", streetAddress: "1 Whitehead St", city: "Key West", state: "FL", country: "USA", postalCode: "33040", nearestAirportName: "Key West International (EYW)", numParkingSpots: 400 },
  { portId: 7, portName: "Port of Galveston", streetAddress: "2502 Harborside Dr", city: "Galveston", state: "TX", country: "USA", postalCode: "77550", nearestAirportName: "William P. Hobby (HOU)", numParkingSpots: 2600 },
  { portId: 8, portName: "George Town Terminal", streetAddress: "Harbour Dr", city: "George Town", country: "Cayman Islands", nearestAirportName: "Owen Roberts International (GCM)", numParkingSpots: 0 },
  { portId: 9, portName: "Pier 91, Smith Cove", streetAddress: "2001 W Garfield St", city: "Seattle", state: "WA", country: "USA", postalCode: "98119", nearestAirportName: "Seattle-Tacoma International (SEA)", numParkingSpots: 1400 },
  { portId: 10, portName: "Juneau Cruise Terminal", streetAddress: "470 S Franklin St", city: "Juneau", state: "AK", country: "USA", postalCode: "99801", nearestAirportName: "Juneau International (JNU)", numParkingSpots: 120 },
  { portId: 11, portName: "Skagway Railroad Dock", streetAddress: "Broadway St", city: "Skagway", state: "AK", country: "USA", postalCode: "99840", nearestAirportName: "Skagway Airport (SGY)", numParkingSpots: 40 },
  { portId: 12, portName: "Ketchikan Berth 3", streetAddress: "Front St", city: "Ketchikan", state: "AK", country: "USA", postalCode: "99901", nearestAirportName: "Ketchikan International (KTN)", numParkingSpots: 90 },
  { portId: 13, portName: "Ogden Point", streetAddress: "185 Dallas Rd", city: "Victoria", state: "BC", country: "Canada", postalCode: "V8V 1A1", nearestAirportName: "Victoria International (YYJ)", numParkingSpots: 300 },
  { portId: 14, portName: "Port Everglades", streetAddress: "1850 Eller Dr", city: "Fort Lauderdale", state: "FL", country: "USA", postalCode: "33316", nearestAirportName: "Fort Lauderdale-Hollywood (FLL)", numParkingSpots: 2800 },
];

export const stateroomTypes: T.StateroomType[] = [
  { stateroomTypeId: 1, typeName: "The Haven Suite", sizeSqft: 540, numBeds: 4, numBathrooms: 2, numBalconies: 2 },
  { stateroomTypeId: 2, typeName: "Club Balcony Suite", sizeSqft: 330, numBeds: 4, numBathrooms: 1.5, numBalconies: 1 },
  { stateroomTypeId: 3, typeName: "Family Large Balcony", sizeSqft: 290, numBeds: 6, numBathrooms: 1.5, numBalconies: 1 },
  { stateroomTypeId: 4, typeName: "Family Balcony", sizeSqft: 240, numBeds: 4, numBathrooms: 1, numBalconies: 1 },
  { stateroomTypeId: 5, typeName: "Oceanview", sizeSqft: 180, numBeds: 2, numBathrooms: 1, numBalconies: 0 },
  { stateroomTypeId: 6, typeName: "Inside", sizeSqft: 150, numBeds: 2, numBathrooms: 1, numBalconies: 0 },
  { stateroomTypeId: 7, typeName: "Studio", sizeSqft: 100, numBeds: 1, numBathrooms: 1, numBalconies: 0 },
];

export const entertainment: T.Entertainment[] = [
  { entertainmentId: 1, entertainmentName: "Theater", feeUsd: 0 },
  { entertainmentId: 2, entertainmentName: "Casino", feeUsd: 0, minAge: 21 },
  { entertainmentId: 3, entertainmentName: "Gym", feeUsd: 0, minAge: 16 },
  { entertainmentId: 4, entertainmentName: "Outdoor pool", feeUsd: 0 },
  { entertainmentId: 5, entertainmentName: "Spa", feeUsd: 45 },
  { entertainmentId: 6, entertainmentName: "Rock climbing wall", feeUsd: 15, minAge: 8 },
  { entertainmentId: 7, entertainmentName: "Kids club", feeUsd: 0 },
  { entertainmentId: 8, entertainmentName: "Comedy club", feeUsd: 0, minAge: 18 },
];

export const packages: T.Package[] = [
  { packageId: 1, packageName: "Unlimited bar", packageCategory: "BEVERAGE", pricingUnit: "PER_NIGHT", priceUsd: 89, minAge: 21 },
  { packageId: 2, packageName: "Soda and juice", packageCategory: "BEVERAGE", pricingUnit: "PER_NIGHT", priceUsd: 14 },
  { packageId: 3, packageName: "Connect, 2 devices", packageCategory: "INTERNET", pricingUnit: "PER_NIGHT", priceUsd: 24 },
  { packageId: 4, packageName: "Connect, streaming", packageCategory: "INTERNET", pricingUnit: "PER_TRIP", priceUsd: 199 },
  { packageId: 5, packageName: "Specialty dining, 3 nights", packageCategory: "DINING", pricingUnit: "PER_TRIP", priceUsd: 159 },
  { packageId: 6, packageName: "Specialty dining, every night", packageCategory: "DINING", pricingUnit: "PER_NIGHT", priceUsd: 49 },
];

// ---------- Ship structure (generated default layout) ----------
// Deck layout: Forward 6, Left 12, Right 12, After 6 cabins. Type depends on deck and location.
export function typeFor(deck: number, loc: T.Location, i: number): number {
  if (deck === 10) return loc === "FORWARD" || loc === "AFTER" ? 1 : 2;
  if (deck === 9) return loc === "LEFT" || loc === "RIGHT" ? (i % 4 === 0 ? 3 : 4) : 5;
  if (deck === 8) return loc === "LEFT" || loc === "RIGHT" ? 5 : 6;
  return i % 3 === 0 ? 7 : 6;
}
export const layout: [T.Location, number][] = [["FORWARD", 6], ["LEFT", 12], ["RIGHT", 12], ["AFTER", 6]];
export const staterooms: T.Stateroom[] = [];
let sid = 1;
for (const [shipId, decks] of [[1, [7, 8, 9, 10]], [2, [8, 9, 10]], [3, [9, 10]]] as [number, number[]][]) {
  for (const deck of decks) {
    let n = 1;
    for (const [loc, count] of layout) {
      for (let i = 0; i < count; i++) {
        staterooms.push({ stateroomId: sid++, shipId, stateroomTypeId: typeFor(deck, loc, i), location: loc, deckNumber: deck, cabinNumber: `${deck}${String(n++).padStart(3, "0")}` });
      }
    }
  }
}

export const entertainmentUnits: T.EntertainmentUnit[] = [1, 2, 3].flatMap((shipId) => [
  { shipId, entertainmentId: 1, unitSeq: 1, floorNumber: 4 },
  { shipId, entertainmentId: 1, unitSeq: 2, floorNumber: 6 },
  { shipId, entertainmentId: 2, unitSeq: 1, floorNumber: 5 },
  { shipId, entertainmentId: 3, unitSeq: 1, floorNumber: 12 },
  { shipId, entertainmentId: 4, unitSeq: 1, floorNumber: 14 },
  { shipId, entertainmentId: 4, unitSeq: 2, floorNumber: 15 },
  { shipId, entertainmentId: 5, unitSeq: 1, floorNumber: 12 },
  { shipId, entertainmentId: 6, unitSeq: 1, floorNumber: 15 },
  { shipId, entertainmentId: 7, unitSeq: 1, floorNumber: 13 },
  { shipId, entertainmentId: 8, unitSeq: 1, floorNumber: 6 },
]);

let rid = 1;
export const restaurants: T.Restaurant[] = [1, 2, 3].flatMap((shipId) => [
  { restaurantId: rid++, shipId, restaurantName: "Harbor Buffet", category: "BUFFET" as const, floorNumber: 14, openTime: "06:00:00", closeTime: "22:00:00", servesDesc: "All-day buffet" },
  { restaurantId: rid++, shipId, restaurantName: "Trattoria", category: "SPECIALTY" as const, cuisine: "Italian", floorNumber: 6, openTime: "17:30:00", closeTime: "22:00:00", servesDesc: "Dinner" },
  { restaurantId: rid++, shipId, restaurantName: "Cantina", category: "SPECIALTY" as const, cuisine: "Mexican", floorNumber: 6, openTime: "17:30:00", closeTime: "22:00:00", servesDesc: "Dinner" },
  { restaurantId: rid++, shipId, restaurantName: "Le Bistro", category: "SPECIALTY" as const, cuisine: "La-carte", floorNumber: 7, openTime: "18:00:00", closeTime: "22:30:00", servesDesc: "Dinner, à la carte" },
  { restaurantId: rid++, shipId, restaurantName: "Shiso", category: "SPECIALTY" as const, cuisine: "Japanese", floorNumber: 7, openTime: "17:00:00", closeTime: "22:00:00", servesDesc: "Sushi and teppanyaki" },
  { restaurantId: rid++, shipId, restaurantName: "Jade Garden", category: "SPECIALTY" as const, cuisine: "Chinese", floorNumber: 7, openTime: "17:00:00", closeTime: "22:00:00", servesDesc: "Dinner" },
  { restaurantId: rid++, shipId, restaurantName: "Deck 5 Café", category: "CAFE" as const, floorNumber: 5, openTime: "00:00:00", closeTime: "23:59:59", servesDesc: "Open 24 hours" },
  { restaurantId: rid++, shipId, restaurantName: "Lido Bar", category: "BAR" as const, floorNumber: 14, openTime: "10:00:00", closeTime: "23:00:00", servesDesc: "Poolside bar" },
  { restaurantId: rid++, shipId, restaurantName: "Chart Room", category: "BAR" as const, floorNumber: 6, openTime: "16:00:00", closeTime: "01:00:00", servesDesc: "Cocktail lounge" },
]);

// ---------- Trips ----------
export const trips: T.Trip[] = [
  { tripId: 1, shipId: 1, tripName: "Caribbean Loop", status: "ON_SALE" },
  { tripId: 2, shipId: 1, tripName: "Western Caribbean", status: "ON_SALE" },
  { tripId: 3, shipId: 2, tripName: "Alaska Inside Passage", status: "ON_SALE" },
  { tripId: 4, shipId: 2, tripName: "Bahamas Long Weekend", status: "DRAFT" },
];

export const tripSegments: T.TripSegment[] = [
  // Trip 1: Miami round trip, 8 nights
  { tripId: 1, segmentSequence: 1, portId: 1, departureDatetime: "2027-03-14T17:00" },
  { tripId: 1, segmentSequence: 2, portId: 2, arrivalDatetime: "2027-03-15T08:00", departureDatetime: "2027-03-15T17:00" },
  { tripId: 1, segmentSequence: 3, portId: 3, arrivalDatetime: "2027-03-17T07:00", departureDatetime: "2027-03-17T18:00" },
  { tripId: 1, segmentSequence: 4, portId: 4, arrivalDatetime: "2027-03-18T08:00", departureDatetime: "2027-03-18T17:00" },
  { tripId: 1, segmentSequence: 5, portId: 5, arrivalDatetime: "2027-03-19T08:00", departureDatetime: "2027-03-19T16:00" },
  { tripId: 1, segmentSequence: 6, portId: 6, arrivalDatetime: "2027-03-21T09:00", departureDatetime: "2027-03-21T18:00" },
  { tripId: 1, segmentSequence: 7, portId: 1, arrivalDatetime: "2027-03-22T07:00" },
  // Trip 2: Galveston to Fort Lauderdale, 7 nights
  { tripId: 2, segmentSequence: 1, portId: 7, departureDatetime: "2027-04-03T16:00" },
  { tripId: 2, segmentSequence: 2, portId: 3, arrivalDatetime: "2027-04-06T08:00", departureDatetime: "2027-04-06T17:00" },
  { tripId: 2, segmentSequence: 3, portId: 8, arrivalDatetime: "2027-04-08T07:00", departureDatetime: "2027-04-08T15:00" },
  { tripId: 2, segmentSequence: 4, portId: 14, arrivalDatetime: "2027-04-10T07:00" },
  // Trip 3: Seattle round trip, 7 nights
  { tripId: 3, segmentSequence: 1, portId: 9, departureDatetime: "2027-06-05T16:00" },
  { tripId: 3, segmentSequence: 2, portId: 10, arrivalDatetime: "2027-06-07T13:00", departureDatetime: "2027-06-07T21:00" },
  { tripId: 3, segmentSequence: 3, portId: 11, arrivalDatetime: "2027-06-08T07:00", departureDatetime: "2027-06-08T18:00" },
  { tripId: 3, segmentSequence: 4, portId: 12, arrivalDatetime: "2027-06-09T10:00", departureDatetime: "2027-06-09T18:00" },
  { tripId: 3, segmentSequence: 5, portId: 13, arrivalDatetime: "2027-06-11T18:00", departureDatetime: "2027-06-11T23:30" },
  { tripId: 3, segmentSequence: 6, portId: 9, arrivalDatetime: "2027-06-12T07:00" },
  // Trip 4: draft, 3 nights
  { tripId: 4, segmentSequence: 1, portId: 14, departureDatetime: "2027-02-12T16:00" },
  { tripId: 4, segmentSequence: 2, portId: 2, arrivalDatetime: "2027-02-13T09:00", departureDatetime: "2027-02-13T18:00" },
  { tripId: 4, segmentSequence: 3, portId: 14, arrivalDatetime: "2027-02-15T07:00" },
];

// Per-trip pricing: base by location (ascending FORWARD < AFTER < LEFT < RIGHT) times a type factor.
const locBase: Record<T.Location, number> = { FORWARD: 100, AFTER: 110, LEFT: 125, RIGHT: 135 };
const typeFactor: Record<number, number> = { 1: 4.2, 2: 2.6, 3: 2.3, 4: 1.9, 5: 1.45, 6: 1.1, 7: 0.85 };
const tripFactor: Record<number, number> = { 1: 1, 2: 0.92, 3: 1.18 };
export const tripStaterooms: T.TripStateroom[] = trips
  .filter((t) => t.tripId in tripFactor)
  .flatMap((t) => staterooms.filter((s) => s.shipId === t.shipId).map((s) => ({
    tripId: t.tripId, stateroomId: s.stateroomId,
    pricePerNightUsd: Math.round(locBase[s.location] * typeFactor[s.stateroomTypeId] * tripFactor[t.tripId]),
    extraPricePerPaxNight: s.stateroomTypeId <= 3 ? 25 : undefined,
  })));

// ---------- People ----------
export const passengers: T.Passenger[] = [
  { passengerId: 1, firstName: "Anika", lastName: "Patel", dateOfBirth: "1986-05-02", gender: "FEMALE", nationality: "American", email: "anika.patel@example.com", phone: "+1 (305) 555-0101", streetAddress: "41 Coral Way", city: "Miami", state: "FL", country: "USA", postalCode: "33145" },
  { passengerId: 2, firstName: "Rohan", lastName: "Patel", dateOfBirth: "1984-11-19", gender: "MALE", nationality: "American", email: "rohan.patel@example.com", phone: "+1 (305) 555-0102", streetAddress: "41 Coral Way", city: "Miami", state: "FL", country: "USA", postalCode: "33145" },
  { passengerId: 3, firstName: "Mira", lastName: "Patel", dateOfBirth: "2014-08-30", gender: "FEMALE", nationality: "American", email: "mira.patel@example.com", phone: "+1 (305) 555-0103", streetAddress: "41 Coral Way", city: "Miami", state: "FL", country: "USA", postalCode: "33145" },
  { passengerId: 4, firstName: "Kabir", lastName: "Patel", dateOfBirth: "2023-01-11", gender: "MALE", nationality: "American", email: "kabir.patel@example.com", phone: "+1 (305) 555-0104", streetAddress: "41 Coral Way", city: "Miami", state: "FL", country: "USA", postalCode: "33145" },
  { passengerId: 5, firstName: "Chidi", lastName: "Okafor", dateOfBirth: "1992-02-14", gender: "MALE", nationality: "Nigerian", email: "chidi.okafor@example.com", phone: "+1 (713) 555-0121", streetAddress: "900 Westheimer Rd", city: "Houston", state: "TX", country: "USA", postalCode: "77006" },
  { passengerId: 6, firstName: "Tomás", lastName: "Reyes", dateOfBirth: "1993-07-07", gender: "MALE", nationality: "Mexican", email: "tomas.reyes@example.com", phone: "+1 (713) 555-0122", streetAddress: "12 Montrose Blvd", city: "Houston", state: "TX", country: "USA", postalCode: "77006" },
  { passengerId: 7, firstName: "Lena", lastName: "Fischer", dateOfBirth: "2007-09-25", gender: "FEMALE", nationality: "German", email: "lena.fischer@example.com", phone: "+49 30 5550 123", streetAddress: "Torstraße 88", city: "Berlin", country: "Germany", postalCode: "10119" },
  { passengerId: 8, firstName: "Wei", lastName: "Chen", dateOfBirth: "1995-03-21", gender: "FEMALE", nationality: "Canadian", email: "wei.chen@example.com", phone: "+1 (604) 555-0131", streetAddress: "220 Davie St", city: "Vancouver", state: "BC", country: "Canada", postalCode: "V6B 5Z6" },
  { passengerId: 9, firstName: "Daniel", lastName: "Chen", dateOfBirth: "1994-12-02", gender: "MALE", nationality: "Canadian", email: "daniel.chen@example.com", phone: "+1 (604) 555-0132", streetAddress: "220 Davie St", city: "Vancouver", state: "BC", country: "Canada", postalCode: "V6B 5Z6" },
  { passengerId: 10, firstName: "Lucia", lastName: "Rivera", dateOfBirth: "1979-06-15", gender: "FEMALE", nationality: "American", email: "lucia.rivera@example.com", phone: "+1 (212) 555-0141", streetAddress: "310 W 86th St", city: "New York", state: "NY", country: "USA", postalCode: "10024" },
  { passengerId: 11, firstName: "Marco", lastName: "Rivera", dateOfBirth: "1977-10-04", gender: "MALE", nationality: "American", email: "marco.rivera@example.com", phone: "+1 (212) 555-0142", streetAddress: "310 W 86th St", city: "New York", state: "NY", country: "USA", postalCode: "10024" },
  { passengerId: 12, firstName: "Sofia", lastName: "Rivera", dateOfBirth: "2008-04-19", gender: "FEMALE", nationality: "American", email: "sofia.rivera@example.com", phone: "+1 (212) 555-0143", streetAddress: "310 W 86th St", city: "New York", state: "NY", country: "USA", postalCode: "10024" },
  { passengerId: 13, firstName: "Mateo", lastName: "Rivera", dateOfBirth: "2012-01-28", gender: "MALE", nationality: "American", email: "mateo.rivera@example.com", phone: "+1 (212) 555-0144", streetAddress: "310 W 86th St", city: "New York", state: "NY", country: "USA", postalCode: "10024" },
  { passengerId: 14, firstName: "Rosa", lastName: "Rivera", dateOfBirth: "1951-08-09", gender: "FEMALE", nationality: "American", email: "rosa.rivera@example.com", phone: "+1 (212) 555-0145", streetAddress: "88 Bennett Ave", city: "New York", state: "NY", country: "USA", postalCode: "10033" },
  { passengerId: 15, firstName: "Erik", lastName: "Lindqvist", dateOfBirth: "1968-02-03", gender: "MALE", nationality: "Swedish", email: "erik.lindqvist@example.com", phone: "+46 8 555 0151", streetAddress: "Sveavägen 20", city: "Stockholm", country: "Sweden", postalCode: "111 57" },
  { passengerId: 16, firstName: "Hana", lastName: "Nguyen", dateOfBirth: "1988-09-12", gender: "FEMALE", nationality: "American", email: "hana.nguyen@example.com", phone: "+1 (206) 555-0161", streetAddress: "1500 4th Ave", city: "Seattle", state: "WA", country: "USA", postalCode: "98101" },
  { passengerId: 17, firstName: "Minh", lastName: "Nguyen", dateOfBirth: "1987-01-30", gender: "MALE", nationality: "American", email: "minh.nguyen@example.com", phone: "+1 (206) 555-0162", streetAddress: "1500 4th Ave", city: "Seattle", state: "WA", country: "USA", postalCode: "98101" },
  { passengerId: 18, firstName: "Linh", lastName: "Nguyen", dateOfBirth: "2019-05-05", gender: "FEMALE", nationality: "American", email: "linh.nguyen@example.com", phone: "+1 (206) 555-0163", streetAddress: "1500 4th Ave", city: "Seattle", state: "WA", country: "USA", postalCode: "98101" },
  { passengerId: 19, firstName: "Grace", lastName: "Holloway", dateOfBirth: "1990-11-11", gender: "FEMALE", nationality: "British", email: "grace.holloway@example.com", phone: "+44 20 5550 1919", streetAddress: "14 Elm Park", city: "London", country: "United Kingdom", postalCode: "SW3 6AU" },
];

export const userAccounts: T.UserAccount[] = [
  { accountId: 1, username: "maya.brooks", isActive: true, mustChangePassword: false, createdDate: "2026-01-05T09:00", accountType: "STAFF" },
  { accountId: 2, username: "daniel.ortiz", isActive: true, mustChangePassword: false, createdDate: "2026-02-11T10:30", createdBy: 1, accountType: "STAFF" },
  { accountId: 3, username: "priya.raman", isActive: true, mustChangePassword: false, createdDate: "2026-03-02T14:15", createdBy: 1, accountType: "STAFF" },
  { accountId: 4, username: "jon.amari", isActive: false, mustChangePassword: false, createdDate: "2026-04-20T08:45", createdBy: 1, accountType: "STAFF" },
  { accountId: 5, username: "sam.whitfield", isActive: true, mustChangePassword: true, createdDate: "2026-11-30T16:00", createdBy: 1, accountType: "STAFF" },
  { accountId: 10, username: "anika.patel", isActive: true, mustChangePassword: false, createdDate: "2026-10-02T11:00", createdBy: 3, accountType: "PASSENGER" },
  { accountId: 11, username: "chidi.okafor", isActive: true, mustChangePassword: true, createdDate: "2026-11-14T12:20", createdBy: 3, accountType: "PASSENGER" },
  { accountId: 12, username: "lucia.rivera", isActive: true, mustChangePassword: false, createdDate: "2026-09-18T15:40", createdBy: 2, accountType: "PASSENGER" },
  { accountId: 13, username: "hana.nguyen", isActive: true, mustChangePassword: false, createdDate: "2026-10-27T09:05", createdBy: 3, accountType: "PASSENGER" },
];
export const staffAccounts: T.StaffAccount[] = [
  { accountId: 1, firstName: "Maya", lastName: "Brooks", permissionLevel: "ADMIN" },
  { accountId: 2, firstName: "Daniel", lastName: "Ortiz", permissionLevel: "TRIPS_AND_BOOKINGS" },
  { accountId: 3, firstName: "Priya", lastName: "Raman", permissionLevel: "BOOKINGS_ONLY" },
  { accountId: 4, firstName: "Jon", lastName: "Amari", permissionLevel: "BOOKINGS_ONLY" },
  { accountId: 5, firstName: "Sam", lastName: "Whitfield", permissionLevel: "TRIPS_AND_BOOKINGS" },
];
export const passengerAccounts: T.PassengerAccount[] = [
  { accountId: 10, passengerId: 1 }, { accountId: 11, passengerId: 5 }, { accountId: 12, passengerId: 10 }, { accountId: 13, passengerId: 16 },
];

// ---------- Groups and bookings ----------
export const guestGroups: T.GuestGroup[] = [
  { groupId: 1, tripId: 1, groupName: "Patel family", groupType: "FAMILY", status: "ACTIVE" },
  { groupId: 2, tripId: 1, groupName: "Okafor and friends", groupType: "FRIENDS", status: "ACTIVE" },
  { groupId: 3, tripId: 1, groupName: "Chen", groupType: "COUPLE", status: "ACTIVE" },
  { groupId: 4, tripId: 1, groupName: "Rivera family", groupType: "FAMILY", status: "ACTIVE" },
  { groupId: 5, tripId: 1, groupName: "Lindqvist", groupType: "SOLO", status: "CANCELLED", cancelledDate: "2026-11-28", cancelReason: "Travel dates changed" },
  { groupId: 6, tripId: 3, groupName: "Nguyen family", groupType: "FAMILY", status: "ACTIVE" },
  { groupId: 7, tripId: 2, groupName: "Patel anniversary", groupType: "COUPLE", status: "ACTIVE" },
];
export const groupMembers: T.GroupMember[] = [
  { groupId: 1, passengerId: 1, isLead: true }, { groupId: 1, passengerId: 2, isLead: false }, { groupId: 1, passengerId: 3, isLead: false }, { groupId: 1, passengerId: 4, isLead: false },
  { groupId: 2, passengerId: 5, isLead: true }, { groupId: 2, passengerId: 6, isLead: false }, { groupId: 2, passengerId: 7, isLead: false },
  { groupId: 3, passengerId: 8, isLead: true }, { groupId: 3, passengerId: 9, isLead: false },
  { groupId: 4, passengerId: 10, isLead: true }, { groupId: 4, passengerId: 11, isLead: false }, { groupId: 4, passengerId: 12, isLead: false }, { groupId: 4, passengerId: 13, isLead: false }, { groupId: 4, passengerId: 14, isLead: false },
  { groupId: 5, passengerId: 15, isLead: true },
  { groupId: 6, passengerId: 16, isLead: true }, { groupId: 6, passengerId: 17, isLead: false }, { groupId: 6, passengerId: 18, isLead: false },
  { groupId: 7, passengerId: 1, isLead: true }, { groupId: 7, passengerId: 2, isLead: false },
];

const cabin = (shipId: number, no: string) => staterooms.find((s) => s.shipId === shipId && s.cabinNumber === no)!.stateroomId;
// Ship 1 deck 9: 9001-9006 forward, 9007-9018 left, 9019-9030 right, 9031-9036 after
export const stateroomBookings: T.StateroomBooking[] = [
  { tripId: 1, stateroomId: cabin(1, "9008"), groupId: 1, bookingDate: "2026-10-02", status: "ACTIVE" },
  { tripId: 1, stateroomId: cabin(1, "8003"), groupId: 2, bookingDate: "2026-11-14", status: "ACTIVE" },
  { tripId: 1, stateroomId: cabin(1, "7004"), groupId: 2, bookingDate: "2026-11-14", status: "ACTIVE" },
  { tripId: 1, stateroomId: cabin(1, "10001"), groupId: 3, bookingDate: "2026-11-20", status: "ACTIVE" },
  { tripId: 1, stateroomId: cabin(1, "9019"), groupId: 4, bookingDate: "2026-09-18", status: "ACTIVE" },
  { tripId: 1, stateroomId: cabin(1, "9020"), groupId: 4, bookingDate: "2026-09-18", status: "ACTIVE" },
  { tripId: 1, stateroomId: cabin(1, "9031"), groupId: 5, bookingDate: "2026-11-01", status: "CANCELLED" },
  { tripId: 3, stateroomId: cabin(2, "9011"), groupId: 6, bookingDate: "2026-10-27", status: "ACTIVE" },
  { tripId: 2, stateroomId: cabin(1, "10005"), groupId: 7, bookingDate: "2026-12-01", status: "ACTIVE" },
];
export const cabinOccupancy: T.CabinOccupancy[] = [
  ...[1, 2, 3, 4].map((p) => ({ tripId: 1, stateroomId: cabin(1, "9008"), passengerId: p })),
  ...[5, 6].map((p) => ({ tripId: 1, stateroomId: cabin(1, "8003"), passengerId: p })),
  { tripId: 1, stateroomId: cabin(1, "7004"), passengerId: 7 },
  ...[8, 9].map((p) => ({ tripId: 1, stateroomId: cabin(1, "10001"), passengerId: p })),
  ...[10, 11, 13].map((p) => ({ tripId: 1, stateroomId: cabin(1, "9019"), passengerId: p })),
  ...[12, 14].map((p) => ({ tripId: 1, stateroomId: cabin(1, "9020"), passengerId: p })),
  ...[16, 17, 18].map((p) => ({ tripId: 3, stateroomId: cabin(2, "9011"), passengerId: p })),
  ...[1, 2].map((p) => ({ tripId: 2, stateroomId: cabin(1, "10005"), passengerId: p })),
];
export const passengerPackages: T.PassengerPackage[] = [
  { passengerId: 1, tripId: 1, packageId: 1, purchaseDate: "2026-10-02" }, { passengerId: 2, tripId: 1, packageId: 1, purchaseDate: "2026-10-02" },
  { passengerId: 1, tripId: 1, packageId: 5, purchaseDate: "2026-10-02" }, { passengerId: 2, tripId: 1, packageId: 5, purchaseDate: "2026-10-02" },
  { passengerId: 3, tripId: 1, packageId: 2, purchaseDate: "2026-10-02" }, { passengerId: 1, tripId: 1, packageId: 3, purchaseDate: "2026-10-02" },
  { passengerId: 5, tripId: 1, packageId: 1, purchaseDate: "2026-11-14" }, { passengerId: 6, tripId: 1, packageId: 1, purchaseDate: "2026-11-14" },
  { passengerId: 7, tripId: 1, packageId: 2, purchaseDate: "2026-11-14" }, { passengerId: 5, tripId: 1, packageId: 4, purchaseDate: "2026-11-14" },
  { passengerId: 8, tripId: 1, packageId: 6, purchaseDate: "2026-11-20" }, { passengerId: 9, tripId: 1, packageId: 6, purchaseDate: "2026-11-20" },
  { passengerId: 10, tripId: 1, packageId: 3, purchaseDate: "2026-09-18" },
  { passengerId: 16, tripId: 3, packageId: 4, purchaseDate: "2026-10-27" },
];
export const entReservations: T.EntReservation[] = [
  { reservationId: 1, groupId: 1, entertainmentId: 1, reservationDatetime: "2027-03-16T20:00" },
  { reservationId: 2, groupId: 1, entertainmentId: 5, reservationDatetime: "2027-03-18T10:00" },
  { reservationId: 3, groupId: 2, entertainmentId: 2 },
  { reservationId: 4, groupId: 4, entertainmentId: 6, reservationDatetime: "2027-03-20T15:00" },
  { reservationId: 5, groupId: 3, entertainmentId: 5, reservationDatetime: "2027-03-16T11:00" },
];
export const entReservationGuests: T.EntReservationGuest[] = [
  { reservationId: 1, passengerId: 1 }, { reservationId: 1, passengerId: 2 }, { reservationId: 1, passengerId: 3 },
  { reservationId: 2, passengerId: 1 },
  { reservationId: 3, passengerId: 5 }, { reservationId: 3, passengerId: 6 },
  { reservationId: 4, passengerId: 12 }, { reservationId: 4, passengerId: 13 },
  { reservationId: 5, passengerId: 8 }, { reservationId: 5, passengerId: 9 },
];
export const payments: T.Payment[] = [
  { paymentId: 1, groupId: 1, paymentDate: "2026-10-02", amountUsd: 2500, paymentMethod: "CREDIT", paymentType: "PAYMENT" },
  { paymentId: 2, groupId: 1, paymentDate: "2026-11-15", amountUsd: 1000, paymentMethod: "DEBIT", paymentType: "PAYMENT" },
  { paymentId: 3, groupId: 2, paymentDate: "2026-11-14", amountUsd: 1500, paymentMethod: "CREDIT", paymentType: "PAYMENT" },
  { paymentId: 4, groupId: 3, paymentDate: "2026-11-20", amountUsd: 4544, paymentMethod: "WALLET", paymentType: "PAYMENT" },
  { paymentId: 5, groupId: 4, paymentDate: "2026-09-18", amountUsd: 3000, paymentMethod: "CREDIT", paymentType: "PAYMENT" },
  { paymentId: 6, groupId: 5, paymentDate: "2026-11-01", amountUsd: 800, paymentMethod: "CASH", paymentType: "PAYMENT" },
  { paymentId: 7, groupId: 5, paymentDate: "2026-11-28", amountUsd: 800, paymentMethod: "CASH", paymentType: "REFUND" },
  { paymentId: 8, groupId: 6, paymentDate: "2026-10-27", amountUsd: 2200, paymentMethod: "CREDIT", paymentType: "PAYMENT" },
  { paymentId: 9, groupId: 7, paymentDate: "2026-12-01", amountUsd: 600, paymentMethod: "CREDIT", paymentType: "PAYMENT" },
];
