// Types mirror the AK_ schema (Part 1 DDL). Field names are camelCase versions of the columns.
// Columns marked "UI assumption" are not in Part 1 yet (see plan.md section 8).

export type Location = "FORWARD" | "AFTER" | "LEFT" | "RIGHT";
export type PermissionLevel = "ADMIN" | "TRIPS_AND_BOOKINGS" | "BOOKINGS_ONLY";
export type Role = PermissionLevel | "PASSENGER";
export type PackageCategory = "BEVERAGE" | "INTERNET" | "DINING";
export type PricingUnit = "PER_NIGHT" | "PER_TRIP";
export type RestaurantCategory = "BUFFET" | "SPECIALTY" | "CAFE" | "BAR";
export type PaymentMethod = "CASH" | "CREDIT" | "DEBIT" | "WALLET";
export type Gender = "MALE" | "FEMALE" | "OTHER";
export type TripStatus = "DRAFT" | "ON_SALE" | "DEPARTED" | "COMPLETED" | "CANCELLED"; // UI assumption
export type RecordStatus = "ACTIVE" | "CANCELLED"; // UI assumption

export interface Ship { shipId: number; shipName: string }
export interface Port {
  portId: number; portName: string; streetAddress: string; city: string; state?: string; country: string;
  postalCode?: string; nearestAirportName: string; numParkingSpots: number;
}
export interface StateroomType {
  stateroomTypeId: number; typeName: string; sizeSqft: number; numBeds: number; numBathrooms: number; numBalconies: number;
}
export interface Entertainment { entertainmentId: number; entertainmentName: string; feeUsd: number; minAge?: number }
export interface Package {
  packageId: number; packageName: string; packageCategory: PackageCategory; pricingUnit: PricingUnit; priceUsd: number; minAge?: number;
}
export interface Stateroom {
  stateroomId: number; shipId: number; stateroomTypeId: number; location: Location; deckNumber: number; cabinNumber: string;
}
export interface EntertainmentUnit { shipId: number; entertainmentId: number; unitSeq: number; floorNumber: number }
export interface Restaurant {
  restaurantId: number; shipId: number; restaurantName: string; category: RestaurantCategory; cuisine?: string;
  floorNumber: number; openTime: string; closeTime: string; servesDesc?: string;
}
export interface Passenger {
  passengerId: number; firstName: string; lastName: string; dateOfBirth: string; gender: Gender; nationality: string;
  email: string; phone: string; streetAddress: string; city: string; state?: string; country: string; postalCode?: string;
}
export interface UserAccount {
  accountId: number; username: string; isActive: boolean; mustChangePassword: boolean; createdDate: string;
  createdBy?: number; accountType: "STAFF" | "PASSENGER";
}
export interface StaffAccount { accountId: number; firstName: string; lastName: string; permissionLevel: PermissionLevel }
export interface PassengerAccount { accountId: number; passengerId: number }
export interface Trip { tripId: number; shipId: number; tripName: string; status: TripStatus }
export interface TripSegment {
  tripId: number; segmentSequence: number; portId: number; arrivalDatetime?: string; departureDatetime?: string;
}
export interface GuestGroup {
  groupId: number; tripId: number; groupName: string; groupType?: string;
  status: RecordStatus; cancelledDate?: string; cancelReason?: string; // UI assumption
}
export interface GroupMember { groupId: number; passengerId: number; isLead: boolean }
export interface TripStateroom { tripId: number; stateroomId: number; pricePerNightUsd: number; extraPricePerPaxNight?: number }
export interface StateroomBooking {
  tripId: number; stateroomId: number; groupId: number; bookingDate: string; status: RecordStatus; // status: UI assumption
}
export interface CabinOccupancy { tripId: number; stateroomId: number; passengerId: number }
export interface PassengerPackage { passengerId: number; tripId: number; packageId: number; purchaseDate: string }
export interface EntReservation { reservationId: number; groupId: number; entertainmentId: number; reservationDatetime?: string }
export interface EntReservationGuest {
  reservationId: number; passengerId: number;
  checkedInAt?: string; feeAppliedUsd?: number; // UI assumption
}
export interface Payment {
  paymentId: number; groupId: number; paymentDate: string; amountUsd: number; paymentMethod: PaymentMethod;
  paymentType: "PAYMENT" | "REFUND"; // UI assumption
}
