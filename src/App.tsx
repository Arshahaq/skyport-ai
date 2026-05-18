import { Navigate, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Landing from "@/pages/Landing";
import PassengerLogin from "@/pages/login/PassengerLogin";
import AuthorityLogin from "@/pages/login/AuthorityLogin";
import CaptainLogin from "@/pages/login/CaptainLogin";
import NotFound from "@/pages/NotFound";

// Passenger
import PassengerDashboard from "@/pages/portals/passenger/PassengerDashboard";
import FlightStatus from "@/pages/portals/passenger/FlightStatus";
import BoardingPass from "@/pages/portals/passenger/BoardingPass";
import Baggage from "@/pages/portals/passenger/Baggage";
import TerminalMap from "@/pages/portals/passenger/TerminalMap";
import Notifications from "@/pages/portals/passenger/Notifications";
import AIConcierge from "@/pages/portals/passenger/AIConcierge";

// Authority
import AuthorityDashboard from "@/pages/portals/authority/AuthorityDashboard";
import LiveTracking from "@/pages/portals/authority/LiveTracking";
import DigitalTwin from "@/pages/portals/authority/DigitalTwin";
import FidsBoard from "@/pages/portals/authority/FidsBoard";
import RunwayState from "@/pages/portals/authority/RunwayState";
import GateState from "@/pages/portals/authority/GateState";
import Kpis from "@/pages/portals/authority/Kpis";
import Incidents from "@/pages/portals/authority/Incidents";
import AIOps from "@/pages/portals/authority/AIOps";

// Captain
import CaptainDashboard from "@/pages/portals/captain/CaptainDashboard";
import Weather from "@/pages/portals/captain/Weather";
import NotamsPage from "@/pages/portals/captain/Notams";
import RoutePlan from "@/pages/portals/captain/RoutePlan";
import AICopilot from "@/pages/portals/captain/AICopilot";
import BirdHazard from "@/pages/portals/captain/BirdHazard";

const guard = (role: "passenger" | "authority" | "captain", el: React.ReactNode) => (
  <ProtectedRoute allowedRoles={[role]}>{el}</ProtectedRoute>
);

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

        {/* Passenger */}
        <Route path="/passenger/dashboard" element={guard("passenger", <PassengerDashboard />)} />
        <Route path="/passenger/flight-status" element={guard("passenger", <FlightStatus />)} />
        <Route path="/passenger/boarding-pass" element={guard("passenger", <BoardingPass />)} />
        <Route path="/passenger/baggage" element={guard("passenger", <Baggage />)} />
        <Route path="/passenger/terminal-map" element={guard("passenger", <TerminalMap />)} />
        <Route path="/passenger/notifications" element={guard("passenger", <Notifications />)} />
        <Route path="/passenger/ai-concierge" element={guard("passenger", <AIConcierge />)} />

        {/* Authority */}
        <Route path="/authority/dashboard" element={guard("authority", <AuthorityDashboard />)} />
        <Route path="/authority/live-tracking" element={guard("authority", <LiveTracking />)} />
        <Route path="/authority/digital-twin" element={guard("authority", <DigitalTwin />)} />
        <Route path="/authority/fids-board" element={guard("authority", <FidsBoard />)} />
        <Route path="/authority/runway-state" element={guard("authority", <RunwayState />)} />
        <Route path="/authority/gate-state" element={guard("authority", <GateState />)} />
        <Route path="/authority/kpis" element={guard("authority", <Kpis />)} />
        <Route path="/authority/incidents" element={guard("authority", <Incidents />)} />
        <Route path="/authority/ai-ops" element={guard("authority", <AIOps />)} />

        {/* Captain */}
        <Route path="/captain/dashboard" element={guard("captain", <CaptainDashboard />)} />
        <Route path="/captain/pre-flight-brief" element={guard("captain", <CaptainDashboard />)} />
        <Route path="/captain/weather" element={guard("captain", <Weather />)} />
        <Route path="/captain/notams" element={guard("captain", <NotamsPage />)} />
        <Route path="/captain/route-plan" element={guard("captain", <RoutePlan />)} />
        <Route path="/captain/ai-copilot" element={guard("captain", <AICopilot />)} />
        <Route path="/captain/bird-hazard" element={guard("captain", <BirdHazard />)} />

        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster richColors position="top-right" />
    </AuthProvider>
  );
}
