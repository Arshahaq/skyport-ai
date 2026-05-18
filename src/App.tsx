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
        <Route
          path="/authority/dashboard"
          element={
            <ProtectedRoute allowedRoles={["authority"]}>
              <AuthorityDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/captain/dashboard"
          element={
            <ProtectedRoute allowedRoles={["captain"]}>
              <CaptainDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster richColors position="top-right" />
    </AuthProvider>
  );
}
