// Shared frame for sign-in screens: navy brand panel on the left, form on harbor white.
import * as React from "react";
import { Link } from "react-router";
import { Logo } from "@/components/domain/logo";
import { RouteLine, routeFromTrip } from "@/components/domain/route-line";
import { tripSummary } from "@/lib/derive";
import { dateRange } from "@/lib/format";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = tripSummary(1);
  return (
    <div className="grid min-h-dvh grid-cols-12 bg-harbor">
      <aside className="col-span-6 flex flex-col justify-between bg-navy-900 px-14 py-12 text-harbor xl:col-span-7">
        <Link to="/" className="self-start"><Logo variant="white" /><span className="sr-only">, home</span></Link>
        <div>
          <p className="max-w-lg font-display text-h2">Your whole voyage, in one place</p>
          <p className="mt-4 max-w-md text-body text-mist">Guests see their cabin, packages and statement. Staff plan trips and take bookings.</p>
          <div className="mt-12">
            <RouteLine stops={routeFromTrip(1)} variant="card" tone="navy" />
            <p className="mt-2 text-sm text-mist">Caribbean Loop, {dateRange(t.startDate, t.endDate)}</p>
          </div>
        </div>
      </aside>
      <main className="col-span-6 flex items-center justify-center px-12 py-12 xl:col-span-5">
        <div className="w-full max-w-sheet">{children}</div>
      </main>
    </div>
  );
}
