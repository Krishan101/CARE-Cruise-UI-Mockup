// Route guards. In the real app every check runs on the server (handoff section 4); these mirror them in the UI.
import * as React from "react";
import { Navigate, useLocation } from "react-router";
import { useSession } from "./session";
import { can, type Capability } from "@/lib/rules";
import { ForbiddenPage } from "@/pages/system/StatusPages";

export function RequireStaff({ children }: { children: React.ReactNode }) {
  const { session } = useSession();
  const loc = useLocation();
  if (!session) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (session.mustChangePassword) return <Navigate to="/set-password" replace />;
  if (session.role === "PASSENGER") return <Navigate to="/portal" replace />;
  return <>{children}</>;
}

export function RequirePassenger({ children }: { children: React.ReactNode }) {
  const { session } = useSession();
  const loc = useLocation();
  if (!session) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (session.mustChangePassword) return <Navigate to="/set-password" replace />;
  if (session.role !== "PASSENGER") return <Navigate to="/staff" replace />;
  return <>{children}</>;
}

/** Renders the 403 page inside the shell when the signed-in role lacks the capability. */
export function Gate({ cap, label, children }: { cap?: Capability; label: string; children: React.ReactNode }) {
  const { session } = useSession();
  if (cap && session && !can(session.role, cap)) return <ForbiddenPage what={label} cap={cap} />;
  return <>{children}</>;
}
