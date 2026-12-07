// HashRouter so the single-file build works when opened straight from disk.
import { HashRouter, Routes, Route, Navigate } from "react-router";
import { MotionConfig } from "motion/react";
import { TooltipProvider } from "@/components/ui/overlay";
import { Toaster } from "@/components/ui/toaster";
import { DesignSystemPage } from "@/pages/system/DesignSystemPage";

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <HashRouter>
          <Routes>
            <Route path="/design-system" element={<DesignSystemPage />} />
            <Route path="*" element={<Navigate to="/design-system" replace />} />
          </Routes>
        </HashRouter>
        <Toaster />
      </TooltipProvider>
    </MotionConfig>
  );
}
