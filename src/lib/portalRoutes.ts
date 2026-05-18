import type { Role } from "@/context/AuthContext";

export interface PortalModule {
  id: string;
  label: string;
  description: string;
  path: string;
  status: string;
}

export const dashboardPathForRole = (role: Role) => `/${role}/dashboard`;

export const PORTAL_MODULES: Record<Role, PortalModule[]> = {
  passenger: [
    { id: "flight-status", label: "Flight Status", description: "Live departures and arrivals across BLR.", path: "/passenger/flight-status", status: "Live" },
    { id: "boarding-pass", label: "Boarding Pass", description: "Digital boarding pass with QR.", path: "/passenger/boarding-pass", status: "Ready" },
    { id: "baggage", label: "Baggage", description: "Real-time baggage tracking timeline.", path: "/passenger/baggage", status: "Tracked" },
    { id: "terminal-map", label: "Terminal Map", description: "T1/T2 wayfinding, gates, lounges & food.", path: "/passenger/terminal-map", status: "Mapped" },
    { id: "notifications", label: "Notifications", description: "Boarding calls, gate changes, alerts.", path: "/passenger/notifications", status: "Synced" },
    { id: "ai-concierge", label: "AI Concierge", description: "Conversational AI for any travel question.", path: "/passenger/ai-concierge", status: "Online" },
  ],
  authority: [
    { id: "live-tracking", label: "Live Tracking", description: "OpenSky aircraft feed around VOBL.", path: "/authority/live-tracking", status: "Live" },
    { id: "digital-twin", label: "Digital Twin", description: "Top-down airside simulation.", path: "/authority/digital-twin", status: "Live" },
    { id: "fids-board", label: "FIDS Board", description: "Departures & arrivals operational display.", path: "/authority/fids-board", status: "Synced" },
    { id: "runway-state", label: "Runway State", description: "Runway occupancy and queue.", path: "/authority/runway-state", status: "Nominal" },
    { id: "gate-state", label: "Gate State", description: "Gate occupancy & turnaround.", path: "/authority/gate-state", status: "Optimized" },
    { id: "kpis", label: "KPIs", description: "OTP, throughput, delay causes.", path: "/authority/kpis", status: "Updated" },
    { id: "incidents", label: "Incidents", description: "Operational incident log.", path: "/authority/incidents", status: "Monitored" },
    { id: "ai-ops", label: "AI Ops", description: "Authority decision-support assistant.", path: "/authority/ai-ops", status: "Online" },
  ],
  captain: [
    { id: "pre-flight-brief", label: "Pre-flight Brief", description: "Aircraft, route, readiness.", path: "/captain/pre-flight-brief", status: "Ready" },
    { id: "weather", label: "Weather", description: "METAR/TAF-style live conditions.", path: "/captain/weather", status: "Live" },
    { id: "notams", label: "NOTAMs", description: "Operational notices for VOBL.", path: "/captain/notams", status: "Current" },
    { id: "route-plan", label: "Route Plan", description: "SID, taxi, route overview.", path: "/captain/route-plan", status: "Planned" },
    { id: "bird-hazard", label: "Bird Hazard AI", description: "AI bird detection + deterrent.", path: "/captain/bird-hazard", status: "Armed" },
    { id: "ai-copilot", label: "AI Copilot", description: "Flight-deck AI assistant.", path: "/captain/ai-copilot", status: "Online" },
  ],
};

export const getPortalNavItems = (role: Role) => [
  { label: "Dashboard", path: dashboardPathForRole(role) },
  ...PORTAL_MODULES[role].map(({ label, path }) => ({ label, path })),
];

export const getPortalModuleById = (role: Role, moduleId: string) =>
  PORTAL_MODULES[role].find((module) => module.id === moduleId);
