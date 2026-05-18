import { Navigate, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Landing from "@/pages/Landing";
import PassengerLogin from "@/pages/login/PassengerLogin";
import AuthorityLogin from "@/pages/login/AuthorityLogin";
import CaptainLogin from "@/pages/login/CaptainLogin";
import PassengerDashboard from "@/pages/dashboards/PassengerDashboard";
import AuthorityDashboard from "@/pages/dashboards/AuthorityDashboard";
import CaptainDashboard from "@/pages/dashboards/CaptainDashboard";
import PortalModulePage from "@/pages/dashboards/PortalModulePage";
import NotFound from "@/pages/NotFound";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login/passenger" element={<PassengerLogin />} />
        <Route path="/login/authority" element={<AuthorityLogin />} />
        <Route path="/login/captain" element={<CaptainLogin />} />

        <Route path="/passenger" element={<Navigate to="/passenger/dashboard" replace />} />
        <Route path="/authority" element={<Navigate to="/authority/dashboard" replace />} />
        <Route path="/captain" element={<Navigate to="/captain/dashboard" replace />} />

        <Route
          path="/passenger/dashboard"
          element={
            <ProtectedRoute allowedRoles={["passenger"]}>
              <PassengerDashboard />
            </ProtectedRoute>
          }
        />
        {[
          "boarding-pass",
          "flight-status",
          "terminal-map",
          "baggage",
          "ai-concierge",
          "notifications",
        ].map((moduleId) => (
          <Route
            key={`passenger-${moduleId}`}
            path={`/passenger/${moduleId}`}
            element={
              <ProtectedRoute allowedRoles={["passenger"]}>
                <PortalModulePage role="passenger" moduleId={moduleId} roleLabel="PASSENGER" />
              </ProtectedRoute>
            }
          />
        ))}
        <Route
          path="/authority/dashboard"
          element={
            <ProtectedRoute allowedRoles={["authority"]}>
              <AuthorityDashboard />
            </ProtectedRoute>
          }
        />
        {[
          "live-tracking",
          "fids-board",
          "runway-state",
          "gate-state",
          "kpis",
          "incidents",
        ].map((moduleId) => (
          <Route
            key={`authority-${moduleId}`}
            path={`/authority/${moduleId}`}
            element={
              <ProtectedRoute allowedRoles={["authority"]}>
                <PortalModulePage role="authority" moduleId={moduleId} roleLabel="AUTHORITY" />
              </ProtectedRoute>
            }
          />
        ))}
        <Route
          path="/captain/dashboard"
          element={
            <ProtectedRoute allowedRoles={["captain"]}>
              <CaptainDashboard />
            </ProtectedRoute>
          }
        />
        {[
          "pre-flight-brief",
          "weather",
          "bird-hazard-radar",
          "notams",
          "route-plan",
          "ai-copilot",
        ].map((moduleId) => (
          <Route
            key={`captain-${moduleId}`}
            path={`/captain/${moduleId}`}
            element={
              <ProtectedRoute allowedRoles={["captain"]}>
                <PortalModulePage role="captain" moduleId={moduleId} roleLabel="CAPTAIN" />
              </ProtectedRoute>
            }
          />
        ))}

        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster richColors position="top-right" />
    </AuthProvider>
  );
}
