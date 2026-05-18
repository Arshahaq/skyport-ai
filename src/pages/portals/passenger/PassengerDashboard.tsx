import { Link } from "react-router-dom";
import { Clock, MapPin, Plane, Cloud, Luggage, Bell, Sparkles } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, StatTile, LiveDot, StatusPill, SectionTitle } from "@/components/common";
import { Button } from "@/components/ui/button";
import { DEMO_PASSENGER_FLIGHT, FLIGHTS, AIRPORT } from "@/lib/blrData";
import { useBLRWeather, weatherDescription, useTicker } from "@/lib/liveFeeds";

export default function PassengerDashboard() {
  const f = DEMO_PASSENGER_FLIGHT;
  const { data: wx } = useBLRWeather();
  useTicker(1000);

  const now = new Date();
  const [h, m] = f.estimated.split(":").map(Number);
  const dep = new Date(); dep.setHours(h, m, 0, 0);
  const diffMs = dep.getTime() - now.getTime();
  const hours = Math.max(0, Math.floor(diffMs / 3600_000));
  const mins = Math.max(0, Math.floor((diffMs % 3600_000) / 60_000));

  return (
    <DashboardShell title="Welcome aboard" subtitle="Your live travel companion at Kempegowda International, Bengaluru."
      roleLabel="PASSENGER" role="passenger" rightSlot={<LiveDot />}>
      {/* Hero ticket */}
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-hero p-6 text-primary-foreground shadow-elevated">
        <div className="absolute inset-0 grid-bg-dark opacity-30" />
        <div className="relative grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              <Sparkles className="h-3 w-3" /> Your next flight
            </div>
            <div className="mt-3 flex items-end gap-6">
              <div>
                <div className="font-mono text-xs opacity-70">{f.origin}</div>
                <div className="text-4xl font-semibold tabular-nums">{f.scheduled}</div>
                <div className="text-sm opacity-80">Bengaluru · {AIRPORT.icao}</div>
              </div>
              <Plane className="mb-2 h-6 w-6 -rotate-12 opacity-70" />
              <div>
                <div className="font-mono text-xs opacity-70">{f.destination}</div>
                <div className="text-4xl font-semibold tabular-nums">10:55</div>
                <div className="text-sm opacity-80">Dubai · OMDB</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 font-mono text-xs">
              <div><span className="opacity-60">FLT</span> <span className="text-accent">{f.flightNo}</span></div>
              <div><span className="opacity-60">GATE</span> <span className="text-accent">{f.gate}</span></div>
              <div><span className="opacity-60">TERM</span> <span className="text-accent">{f.terminal}</span></div>
              <div><span className="opacity-60">SEAT</span> <span className="text-accent">14A</span></div>
              <div><span className="opacity-60">ZONE</span> <span className="text-accent">2</span></div>
              <StatusPill status={f.status} />
            </div>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 p-5 backdrop-blur">
            <div className="flex items-center gap-2 text-xs opacity-75"><Clock className="h-3.5 w-3.5" /> Boarding closes in</div>
            <div className="mt-1 flex items-baseline gap-2 font-mono text-5xl">
              {hours}<span className="text-2xl opacity-60">h</span>
              {mins.toString().padStart(2, "0")}<span className="text-2xl opacity-60">m</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-white/10 p-2">
                <div className="opacity-60">Walk to gate</div>
                <div className="font-mono text-base">8 min</div>
              </div>
              <div className="rounded-lg bg-white/10 p-2">
                <div className="opacity-60">Security wait</div>
                <div className="font-mono text-base">12 min</div>
              </div>
            </div>
            <Link to="/passenger/boarding-pass">
              <Button className="mt-4 w-full" variant="secondary" size="sm">Show boarding pass</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <StatTile label="Temperature" value={`${wx.temperature.toFixed(0)}°C`} delta={weatherDescription(wx.weatherCode)} icon={<Cloud />} accent="cyan" />
        <StatTile label="Wind" value={`${wx.windSpeed.toFixed(0)} km/h`} delta={`${wx.windDirection.toFixed(0)}°`} icon={<MapPin />} />
        <StatTile label="Visibility" value={`${((wx.visibility ?? 9000) / 1000).toFixed(1)} km`} delta="Operations normal" accent="green" />
        <StatTile label="Active flights" value={FLIGHTS.length} delta="At BLR right now" accent="navy" />
      </div>

      <SectionTitle eyebrow="Shortcuts" title="Jump to" />
      <div className="grid gap-3 md:grid-cols-3">
        {[
          { to: "/passenger/flight-status", icon: <Plane className="h-4 w-4" />, label: "Live flights", sub: "Departures & arrivals" },
          { to: "/passenger/baggage", icon: <Luggage className="h-4 w-4" />, label: "Baggage tracking", sub: "Bag tag BLR4421X" },
          { to: "/passenger/terminal-map", icon: <MapPin className="h-4 w-4" />, label: "Terminal map", sub: "Find lounges & food" },
          { to: "/passenger/notifications", icon: <Bell className="h-4 w-4" />, label: "Notifications", sub: "3 unread" },
          { to: "/passenger/ai-concierge", icon: <Sparkles className="h-4 w-4" />, label: "AI Concierge", sub: "Ask anything" },
          { to: "/passenger/boarding-pass", icon: <Plane className="h-4 w-4" />, label: "Boarding pass", sub: "Gate 22 · Seat 14A" },
        ].map((s) => (
          <Link key={s.to} to={s.to}>
            <GlassCard className="group transition hover:border-accent/50 hover:shadow-elevated">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">{s.icon}</div>
                <div>
                  <div className="text-sm font-medium">{s.label}</div>
                  <div className="text-xs text-muted-foreground">{s.sub}</div>
                </div>
              </div>
            </GlassCard>
          </Link>
        ))}
      </div>
    </DashboardShell>
  );
}
