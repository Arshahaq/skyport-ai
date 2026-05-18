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
    { id: "boarding-pass", label: "Boarding Pass", description: "Digital boarding pass, seat, gate and boarding sequence.", path: "/passenger/boarding-pass", status: "Ready" },
    { id: "flight-status", label: "Flight Status", description: "Live flight timeline with delay and gate-change intelligence.", path: "/passenger/flight-status", status: "Live" },
    { id: "terminal-map", label: "Terminal Map", description: "Terminal wayfinding, security lanes and walking-time guidance.", path: "/passenger/terminal-map", status: "Mapped" },
    { id: "baggage", label: "Baggage", description: "Bag scan timeline, belt assignment and arrival prediction.", path: "/passenger/baggage", status: "Tracked" },
    { id: "ai-concierge", label: "AI Concierge", description: "Passenger support for disruption, airport services and connections.", path: "/passenger/ai-concierge", status: "Online" },
    { id: "notifications", label: "Notifications", description: "Operational alerts, boarding calls and trip reminders.", path: "/passenger/notifications", status: "Synced" },
  ],
  authority: [
    { id: "live-tracking", label: "Live Tracking", description: "Surface movement, aircraft positions and turnaround status.", path: "/authority/live-tracking", status: "Live" },
    { id: "fids-board", label: "FIDS Board", description: "Arrivals, departures, gate displays and passenger messaging.", path: "/authority/fids-board", status: "Synced" },
    { id: "runway-state", label: "Runway State", description: "Runway availability, occupancy and closure advisories.", path: "/authority/runway-state", status: "Nominal" },
    { id: "gate-state", label: "Gate State", description: "Gate occupancy, conflicts, cleaning and boarding readiness.", path: "/authority/gate-state", status: "Optimized" },
    { id: "kpis", label: "KPIs", description: "OTP, taxi time, throughput and operational efficiency metrics.", path: "/authority/kpis", status: "Updated" },
    { id: "incidents", label: "Incidents", description: "Operational incidents, priority handling and response log.", path: "/authority/incidents", status: "Monitored" },
  ],
  captain: [
    { id: "pre-flight-brief", label: "Pre-flight Brief", description: "Aircraft, airport, route and operational readiness briefing.", path: "/captain/pre-flight-brief", status: "Ready" },
    { id: "weather", label: "Weather", description: "METAR-style weather, wind, visibility and runway condition summary.", path: "/captain/weather", status: "Live" },
    { id: "bird-hazard-radar", label: "Bird Hazard Radar", description: "Avian activity risk map, deterrent status and hazard alerts.", path: "/captain/bird-hazard-radar", status: "Armed" },
    { id: "notams", label: "NOTAMs", description: "Operational notices, runway restrictions and airfield advisories.", path: "/captain/notams", status: "Current" },
    { id: "route-plan", label: "Route Plan", description: "Taxi route, departure runway and SID readiness overview.", path: "/captain/route-plan", status: "Planned" },
    { id: "ai-copilot", label: "AI Copilot", description: "Flight-deck operations assistant for pre-flight decision support.", path: "/captain/ai-copilot", status: "Online" },
  ],
};

export const getPortalNavItems = (role: Role) => [
  { label: "Dashboard", path: dashboardPathForRole(role) },
  ...PORTAL_MODULES[role].map(({ label, path }) => ({ label, path })),
];

export const getPortalModuleById = (role: Role, moduleId: string) =>
  PORTAL_MODULES[role].find((module) => module.id === moduleId);