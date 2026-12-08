# Database assumptions behind the CARE UI mockup

For the developer and the database owner. The mockup runs on mock data shaped like the Part 1 `AK_` schema (`src/mock/types.ts` mirrors every table; field names are camelCase versions of the columns). This file lists everything the UI needs that the Part 1 schema does not hold yet, plus the rules the UI enforces that the database should enforce too.

Status: written against the provisional data. When the Part 1 sample SQL (`AK_Project_Part1_data_mysql.sql`) is loaded, recheck section 1 against the real DDL.

---

## 1. Columns to add

| Table | Column | Suggested type | Values | Used by |
|---|---|---|---|---|
| `AK_TRIP` | `STATUS` | `VARCHAR(12) NOT NULL DEFAULT 'DRAFT'` | `DRAFT`, `ON_SALE`, `DEPARTED`, `COMPLETED`, `CANCELLED` | Trips list and filters, put on sale, trip cancellation, landing and booking wizard (only `ON_SALE` trips are bookable) |
| `AK_GUEST_GROUP` | `STATUS` | `VARCHAR(10) NOT NULL DEFAULT 'ACTIVE'` | `ACTIVE`, `CANCELLED` | Groups list filter, group cancellation, statement (cancelled groups are read only) |
| `AK_GUEST_GROUP` | `CANCELLED_DATE` | `DATE NULL` | Set when cancelled | Group header, statement |
| `AK_GUEST_GROUP` | `CANCEL_REASON` | `VARCHAR(200) NULL` | Required when cancelling | Cancel group and cancel trip dialogs |
| `AK_STATEROOM_BOOKING` | `STATUS` | `VARCHAR(10) NOT NULL DEFAULT 'ACTIVE'` | `ACTIVE`, `CANCELLED` | Release cabin, group cancellation (see section 2) |
| `AK_ENT_RESERVATION_GUEST` | `CHECKED_IN_AT` | `DATETIME NULL` | Set at check-in | Check-in screen, portal entertainment |
| `AK_ENT_RESERVATION_GUEST` | `FEE_APPLIED_USD` | `DECIMAL(8,2) NULL` | Defaults to the catalog fee, staff can override per guest | Check-in screen, group statement |
| `AK_PAYMENT` | `PAYMENT_TYPE` | `VARCHAR(8) NOT NULL DEFAULT 'PAYMENT'` | `PAYMENT`, `REFUND` | Payments tab, refunds on cancellation, statement and balance |
| `AK_USER_ACCOUNT` | `USERNAME` kept separate from the passenger email | (existing column, no change in type) | Passenger usernames start as their email and do not change when the email changes | Portal profile, passenger logins |
| `AK_PACKAGE` or a link table | Which restaurant categories a package opens | Link table `AK_PACKAGE_RESTAURANT_CATEGORY (PACKAGE_ID, CATEGORY)` | e.g. beverage packages open `BAR`, dining packages open `SPECIALTY` | Portal Packages and dining page ("In your package" tags) |

The mockup currently hard-codes the last mapping: beverage packages open bars, dining packages open specialty restaurants, internet packages open none.

## 2. Primary key on `AK_STATEROOM_BOOKING`

The key `(TRIP_ID, STATEROOM_ID)` cannot hold a cancelled row and a new booking of the same cabin at the same time. Pick one:

1. Add `STATUS` to the key, or add a surrogate `BOOKING_ID` and a unique index on `(TRIP_ID, STATEROOM_ID)` filtered to `STATUS = 'ACTIVE'` (MySQL has no filtered index; enforce it with a trigger or in the application).
2. Move released and cancelled rows to `AK_STATEROOM_BOOKING_HISTORY` and keep only live bookings in the main table.

What the mockup does today: releasing a single cabin deletes its booking row and its occupancy rows; cancelling a whole group keeps its booking rows with `STATUS = 'CANCELLED'`.

## 3. Rules the UI enforces (enforce in the database or API too)

From the handoff section 7. The UI checks each one at the step where it can fail (`src/lib/rules.ts`); the database should still refuse bad rows.

| # | Rule | Suggested enforcement |
|---|---|---|
| 1 | A passenger is in at most one active group per trip | Unique `(PASSENGER_ID, TRIP_ID)` through the group, via trigger |
| 2 | Guests aged 5 or over in a cabin cannot exceed the stateroom type’s beds (age on the trip start date) | Trigger on `AK_CABIN_OCCUPANCY` |
| 3 | A ship cannot have two trips whose dates overlap | Trigger on `AK_TRIP_SEGMENT` |
| 4 | A booked cabin belongs to the trip’s ship | Trigger, or a composite foreign key through `AK_TRIP_STATEROOM` |
| 5 | A ship’s structure (cabins, entertainment units, restaurants) locks once any trip uses it | Trigger on the structure tables |
| 6 | Packages are for guests aged 5 or over, and the package’s minimum age (the bar is 21) applies, both on the trip start date | Trigger on `AK_PASSENGER_PACKAGE` |
| 7 | A cabin occupant is a member of the booking’s group | Trigger on `AK_CABIN_OCCUPANCY` |
| 8 | Price order by location: forward, after, left, right, lowest to highest | Guidance only; the UI warns, it does not block |
| 9 | Permissions by role (section 6) | Database users or API middleware per role |
| | Itinerary times run in order; the first call has no arrival and the last no departure | `CHECK` on the segment, trigger across segments |
| | Payments cannot exceed the balance; refunds cannot exceed what was paid | Application check at insert |
| | Username unique; passenger email and phone unique | Unique indexes |

## 4. Derived, never stored

The UI computes these from other columns (`src/lib/derive.ts`). Store none of them, or expose them through views:

- Passenger age (from date of birth, on the trip start date for rules)
- Trip start and end port, start and end date, number of nights (from `AK_TRIP_SEGMENT`)
- Group statement lines, charges, paid and balance (from bookings, prices, packages, reservations and payments)

## 5. Accounts and passwords

- A staff account is created with a temporary password and `MUST_CHANGE_PASSWORD = 1`.
- A passenger login uses the email as username and the date of birth (`DDMMYYYY`) as the first password, also with `MUST_CHANGE_PASSWORD = 1`.
- There is no email reset in the schema: "Forgot password" tells the person to ask an admin (staff) or their agent (passenger), who resets it to the first-password rule.
- Password rules on change: 10 or more characters, at least one letter and one number, not the username or the date of birth.
- Turned-off accounts (`IS_ACTIVE = 0`) cannot sign in and see a specific message.

## 6. Roles

| Permission level | Can open |
|---|---|
| `ADMIN` | Everything: accounts, catalogs, ships and ship builder, plus all trip and booking screens |
| `TRIPS_AND_BOOKINGS` | Trips, itinerary editor, cabin pricing, and all booking screens |
| `BOOKINGS_ONLY` | Booking dashboard, passengers, new booking, groups, check-in |
| Passenger | The portal, for their own group only |

The full map is `can(role, capability)` in `src/lib/rules.ts`.
