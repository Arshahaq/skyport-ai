import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, StatTile, LiveDot, SectionTitle, StatusPill } from "@/components/common";
import AirportTwin from "@/components/twin/AirportTwin";
import { Activity, Plane, Timer, Users, Gauge, AlertTriangle } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, AreaChart, Area, CartesianGrid } from "recharts";
import { KPIS, HOURLY_MOVEMENTS, INCIDENTS, FLIGHTS, RUNWAYS } from "@/lib/blrData";
import { useBLRWeather, weatherDescription } from "@/lib/liveFeeds";

export default function AuthorityDashboard() {
  const { data: wx } = useBLRWeather();
  return (
    <DashboardShell title="Airport Operations Center" subtitle="Kempegowda Intl (VOBL) · BLR · live operational overview"
      roleLabel="AUTHORITY" role="authority" rightSlot={<LiveDot />}>
      <div className="mb-6 grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatTile label="On-time" value={`${KPIS.onTimePerformance}%`} delta="↑ 1.2 vs y'day" icon={<Gauge />} accent="green" />
        <StatTile label="Active flights" value={KPIS.activeFlights} delta="Airside + airborne" icon={<Plane />} accent="cyan" />
        <StatTile label="Avg taxi" value={`${KPIS.avgTaxiTime} min`} delta="Target ≤ 12" icon={<Timer />} />
        <StatTile label="Pax flow" value={KPIS.paxThroughput.toLocaleString()} delta="Last 6h" icon={<Users />} accent="cyan" />
        <StatTile label="Runway util" value={`${KPIS.runwayUtilization}%`} delta="Both RWY active" icon={<Activity />} accent="amber" />
        <StatTile label="Incidents" value={INCIDENTS.length} delta="2 monitoring" icon={<AlertTriangle />} accent="red" />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <GlassCard>
          <SectionTitle eyebrow="Airside" title="Live digital twin" />
          <AirportTwin compact />
        </GlassCard>
        <GlassCard>
          <SectionTitle eyebrow="Weather" title="BLR conditions" />
          <div className="space-y-3">
            <div className="rounded-lg bg-secondary/50 p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">METAR</div>
              <div className="mt-1 font-mono text-sm">
                VOBL {String(new Date().getUTCHours()).padStart(2, "0")}30Z {String(Math.round(wx.windDirection)).padStart(3, "0")}{String(Math.round(wx.windSpeed)).padStart(2, "0")}KT {(wx.visibility ?? 9000) >= 9999 ? "9999" : wx.visibility} FEW020 {Math.round(wx.temperature)}/{Math.round(wx.temperature - 6)} Q1013 NOSIG
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Mini label="Temp" value={`${wx.temperature.toFixed(0)}°C`} />
              <Mini label="Wind" value={`${wx.windSpeed.toFixed(0)} km/h`} />
              <Mini label="Visibility" value={`${((wx.visibility ?? 9000) / 1000).toFixed(1)} km`} />
              <Mini label="Conditions" value={weatherDescription(wx.weatherCode)} />
            </div>
            <div className="rounded-lg border border-border p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Runway in use</div>
              {RUNWAYS.map((r) => (
                <div key={r.id} className="mt-1 flex items-center justify-between text-sm">
                  <span className="font-mono">{r.id}</span>
                  <span className="text-muted-foreground">{r.mode}</span>
                  <span className="text-success text-xs">{r.status}</span>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <SectionTitle eyebrow="Throughput" title="Hourly aircraft movements" />
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={HOURLY_MOVEMENTS}>
              <CartesianGrid strokeDasharray="2 4" opacity={0.3} />
              <XAxis dataKey="hour" fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Area type="monotone" dataKey="arr" stroke="oklch(0.55 0.18 220)" fill="oklch(0.72 0.14 220 / 0.3)" />
              <Area type="monotone" dataKey="dep" stroke="oklch(0.32 0.08 250)" fill="oklch(0.32 0.08 250 / 0.3)" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard>
          <SectionTitle eyebrow="Alerts" title="Live incident feed" />
          <div className="space-y-2">
            {INCIDENTS.map((inc) => (
              <div key={inc.id} className="flex items-center justify-between rounded-md border border-border bg-card/50 px-3 py-2">
                <div>
                  <div className="font-mono text-[10px] text-muted-foreground">{inc.id} · {inc.time}</div>
                  <div className="text-sm">{inc.title}</div>
                  <div className="text-xs text-muted-foreground">{inc.area}</div>
                </div>
                <StatusPill status={inc.severity === "HIGH" ? "DELAYED" : inc.status} />
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <SectionTitle eyebrow="Now" title="Next departures" />
      <GlassCard className="overflow-hidden p-0">
        <table className="w-full font-mono text-sm">
          <thead className="bg-secondary/60 text-[10px] uppercase tracking-wider text-muted-foreground">
            <tr><th className="px-3 py-2 text-left">Flight</th><th className="px-3 py-2 text-left">To</th><th className="px-3 py-2 text-left">Sched</th><th className="px-3 py-2 text-left">Gate</th><th className="px-3 py-2 text-left">Stand</th><th className="px-3 py-2 text-left">Status</th></tr>
          </thead>
          <tbody>
            {FLIGHTS.filter((f) => f.direction === "departure").slice(0, 6).map((f) => (
              <tr key={f.id} className="border-t border-border/60">
                <td className="px-3 py-2 text-accent">{f.flightNo}</td>
                <td className="px-3 py-2">{f.destination}</td>
                <td className="px-3 py-2">{f.scheduled}</td>
                <td className="px-3 py-2">{f.gate}</td>
                <td className="px-3 py-2">{f.stand}</td>
                <td className="px-3 py-2"><StatusPill status={f.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </DashboardShell>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-card/50 p-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-mono">{value}</div>
    </div>
  );
}
