// Navigation config. Every staff destination names the capability it needs (handoff section 4);
// the sidebar hides what a role cannot use, and the route guard returns 403 if someone goes there anyway.
import {
  LayoutDashboard, CalendarPlus, Users, UsersRound, ClipboardCheck, Route, Tags, Ship, MapPin, BedDouble,
  Ticket, Package, UserCog, KeyRound, Anchor, Utensils, PartyPopper, Receipt, UserRound, type LucideIcon,
} from "lucide-react";
import type { Capability } from "@/lib/rules";

export interface NavItem {
  to: string; label: string; icon: LucideIcon; cap?: Capability; phase: number;
  /** What the finished screen will do; shown on the placeholder. */
  will: string[];
}
export interface NavSection { title?: string; items: NavItem[] }

export const staffNav: NavSection[] = [
  { items: [
    { to: "/staff", label: "Dashboard", icon: LayoutDashboard, phase: 6, will: ["Departures in the next 30 days", "Cabin occupancy by upcoming trip", "Groups with a balance due", "Today’s bookings and pending check-ins"] },
  ] },
  { title: "Bookings", items: [
    { to: "/staff/bookings/new", label: "New booking", icon: CalendarPlus, cap: "book", phase: 8, will: ["Nine-step wizard: trip, lead passenger, group, cabins, occupancy, packages, entertainment, payment, review", "Rules checked at each step"] },
    { to: "/staff/passengers", label: "Passengers", icon: Users, cap: "managePassengers", phase: 8, will: ["Search by email or phone", "Match returning guests instead of duplicating them", "Create and edit passengers"] },
    { to: "/staff/groups", label: "Groups", icon: UsersRound, cap: "book", phase: 8, will: ["Every group by trip, with status and balance", "Group workspace: members, cabins, occupancy, packages, entertainment, payments, statement"] },
    { to: "/staff/check-in", label: "Check-in", icon: ClipboardCheck, cap: "checkIn", phase: 8, will: ["Entertainment check-in by reservation", "Fee prefilled from the catalog, staff can override"] },
  ] },
  { title: "Trips", items: [
    { to: "/staff/trips", label: "Trips", icon: Route, cap: "manageTrips", phase: 7, will: ["Trips with derived start and end port, dates and nights", "Itinerary editor with overlap and time checks"] },
    { to: "/staff/pricing", label: "Cabin pricing", icon: Tags, cap: "priceCabins", phase: 7, will: ["Deck map pricing per trip", "Bulk price by location or type", "Location price order warning"] },
  ] },
  { title: "Fleet", items: [
    { to: "/staff/ships", label: "Ships", icon: Ship, cap: "manageShips", phase: 6, will: ["Ships with lock status", "Ship builder: cabins, entertainment units, restaurants", "Start from the default layout"] },
  ] },
  { title: "Catalogs", items: [
    { to: "/staff/catalogs/ports", label: "Ports", icon: MapPin, cap: "manageCatalogs", phase: 6, will: ["Ports with address, nearest airport and parking"] },
    { to: "/staff/catalogs/stateroom-types", label: "Stateroom types", icon: BedDouble, cap: "manageCatalogs", phase: 6, will: ["Size, beds for guests 5 and over, bathrooms, balconies"] },
    { to: "/staff/catalogs/entertainment", label: "Entertainment", icon: Ticket, cap: "manageCatalogs", phase: 6, will: ["Activities with fee and minimum age"] },
    { to: "/staff/catalogs/packages", label: "Packages", icon: Package, cap: "manageCatalogs", phase: 6, will: ["Beverage, internet and dining packages", "Per night or per trip pricing, minimum age"] },
  ] },
  { title: "Accounts", items: [
    { to: "/staff/accounts/staff", label: "Staff accounts", icon: UserCog, cap: "manageStaff", phase: 6, will: ["Create staff, set permission level", "Turn accounts on and off, reset passwords"] },
    { to: "/staff/accounts/passengers", label: "Passenger logins", icon: KeyRound, cap: "manageStaff", phase: 6, will: ["Give a passenger a portal login", "Initial password from date of birth, changed on first sign-in"] },
  ] },
];

export const portalNav: NavItem[] = [
  { to: "/portal", label: "My voyage", icon: Anchor, phase: 9, will: ["Countdown, ship and itinerary", "Trip switcher when you have more than one voyage"] },
  { to: "/portal/cabin", label: "Cabin", icon: BedDouble, phase: 9, will: ["Your cabin, deck and cabin mates"] },
  { to: "/portal/packages", label: "Packages and dining", icon: Utensils, phase: 9, will: ["Your packages and the venues they open", "Restaurant hours by deck"] },
  { to: "/portal/entertainment", label: "Entertainment", icon: PartyPopper, phase: 9, will: ["Your group’s reservations and who is included"] },
  { to: "/portal/statement", label: "Statement", icon: Receipt, phase: 9, will: ["Charges, payments and balance", "Printable statement"] },
  { to: "/portal/profile", label: "Profile", icon: UserRound, phase: 9, will: ["Contact details", "Change password"] },
];

export const allStaffItems = staffNav.flatMap((s) => s.items);
/** Find the nav item for a path, longest match first. */
export function itemFor(path: string, items: NavItem[] = allStaffItems): NavItem | undefined {
  return [...items].sort((a, b) => b.to.length - a.to.length).find((i) => path === i.to || (i.to !== "/staff" && i.to !== "/portal" && path.startsWith(i.to + "/")));
}
