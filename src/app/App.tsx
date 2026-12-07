// HashRouter so the single-file build works when opened straight from disk.
import { HashRouter, Routes, Route, Navigate, useLocation } from "react-router";
import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { TooltipProvider } from "@/components/ui/overlay";
import { Toaster } from "@/components/ui/toaster";
import { SessionProvider } from "./session";
import { DesignSystemPage } from "@/pages/system/DesignSystemPage";
import { SignedInPlaceholder } from "@/pages/system/SignedInPlaceholder";
import { LandingPage } from "@/pages/public/LandingPage";
import { LoginPage } from "@/pages/public/LoginPage";
import { SetPasswordPage } from "@/pages/public/SetPasswordPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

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
              <Route path="/admin/*" element={<SignedInPlaceholder area="admin console" />} />
              <Route path="/planner/*" element={<SignedInPlaceholder area="trip planner" />} />
              <Route path="/bookings/*" element={<SignedInPlaceholder area="booking desk" />} />
              <Route path="/portal/*" element={<SignedInPlaceholder area="passenger portal" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </HashRouter>
          <Toaster />
        </SessionProvider>
      </TooltipProvider>
    </MotionConfig>
  );
}
