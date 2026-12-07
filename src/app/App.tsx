// HashRouter so the single-file build works when opened straight from disk.
import { HashRouter, Routes, Route, useLocation } from "react-router";
import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { TooltipProvider } from "@/components/ui/overlay";
import { Toaster } from "@/components/ui/toaster";
import { SessionProvider } from "./session";
import { RequirePassenger, RequireStaff, Gate } from "./guards";
import { StaffShell, PortalShell } from "./shells";
import { allStaffItems, portalNav } from "./nav";
import { DesignSystemPage } from "@/pages/system/DesignSystemPage";
import { ComingSoon, NotFoundPage } from "@/pages/system/StatusPages";
import { LandingPage } from "@/pages/public/LandingPage";
import { LoginPage } from "@/pages/public/LoginPage";
import { SetPasswordPage } from "@/pages/public/SetPasswordPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

const rel = (to: string, base: string) => to.slice(base.length + 1);

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <SessionProvider>
          <HashRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/set-password" element={<SetPasswordPage />} />
              <Route path="/design-system" element={<DesignSystemPage />} />

              <Route path="/staff" element={<RequireStaff><StaffShell /></RequireStaff>}>
                {allStaffItems.map((i) => i.to === "/staff"
                  ? <Route key={i.to} index element={<ComingSoon item={i} />} />
                  : <Route key={i.to} path={rel(i.to, "/staff")} element={<Gate cap={i.cap} label={i.label}><ComingSoon item={i} /></Gate>} />)}
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route path="/portal" element={<RequirePassenger><PortalShell /></RequirePassenger>}>
                {portalNav.map((i) => i.to === "/portal"
                  ? <Route key={i.to} index element={<ComingSoon item={i} portal />} />
                  : <Route key={i.to} path={rel(i.to, "/portal")} element={<ComingSoon item={i} portal />} />)}
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage standalone />} />
            </Routes>
          </HashRouter>
          <Toaster />
        </SessionProvider>
      </TooltipProvider>
    </MotionConfig>
  );
}
