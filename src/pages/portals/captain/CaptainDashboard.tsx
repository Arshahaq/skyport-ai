import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, StatTile, SectionTitle, LiveDot } from "@/components/common";
import { Plane, Wind, Eye, Gauge, MapPin } from "lucide-react";
import { useBLRWeather, weatherDescription } from "@/lib/liveFeeds";
import { NOTAMS } from "@/lib/blrData";

export default function CaptainDashboard() {
  const { data: wx } = useBLRWeather();
  return (
    <DashboardShell title="Pre-flight Briefing" subtitle="EK 565 · BLR → DXB · A6-EOC · B777-300ER"
      roleLabel="CAPTAIN" role="captain" rightSlot={<LiveDot />}>

      <div className="mb-6 grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl bg-hero p-6 text-primary-foreground shadow-elevated">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
            <Plane className="h-3 w-3" /> Flight brief · 18 MAY 2025
          </div>
          <div className="mt-3 grid grid-cols-3 gap-4">
            <Stat label="Aircraft" value="B777-300ER" />
            <Stat label="Reg" value="A6-EOC" />
            <Stat label="Cycle" value="42,118" />
            <Stat label="Route" value="VOBL → OMDB" />
            <Stat label="Distance" value="2,838 nm" />
            <Stat label="Block time" value="3h 55m" />
            <Stat label="ZFW" value="186,400 kg" />
            <Stat label="Block fuel" value="62,800 kg" />
            <Stat label="Cost index" value="68" />
          </div>
        </div>
        <GlassCard>
          <SectionTitle eyebrow="Departure" title="RWY assignment" />
          <div className="rounded-lg border border-border bg-secondary/40 p-4 font-mono">
            <div className="text-xs uppercase text-muted-foreground">SID</div>
            <div className="text-xl">PEXAR1B · RWY 09L</div>
            <div className="mt-2 text-xs text-muted-foreground">TWY A → A6 → backtrack 09L</div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <Stat dark label="Headwind" value="11 kt" />
            <Stat dark label="Crosswind" value="04 kt L" />
            <Stat dark label="Temp" value={`${wx.temperature.toFixed(0)}°C`} />
            <Stat dark label="QNH" value="1013" />
          </div>
        </GlassCard>
      </div>

      <div className="mb-6 grid gap-3 md:grid-cols-4">
        <StatTile label="Wind" value={`${wx.windSpeed.toFixed(0)} km/h`} delta={`${wx.windDirection.toFixed(0)}°`} icon={<Wind />} accent="cyan" />
        <StatTile label="Visibility" value={`${((wx.visibility ?? 9000) / 1000).toFixed(1)} km`} delta="CAT-I avail" icon={<Eye />} accent="green" />
        <StatTile label="Conditions" value={weatherDescription(wx.weatherCode)} icon={<Gauge />} />
        <StatTile label="NOTAMs" value={NOTAMS.length} delta="2 critical to brief" icon={<MapPin />} accent="amber" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <SectionTitle eyebrow="Active notices" title="NOTAMs to brief" />
          <ul className="space-y-2">
            {NOTAMS.slice(0, 3).map((n) => (
              <li key={n.id} className="rounded-lg border border-border bg-card/60 p-3">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase text-muted-foreground">
                  <span>{n.id} · {n.subject}</span>
                  <span className={n.severity === "HIGH" ? "text-destructive" : n.severity === "MEDIUM" ? "text-warning" : "text-success"}>{n.severity}</span>
                </div>
                <div className="mt-1 text-sm">{n.body}</div>
              </li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard>
          <SectionTitle eyebrow="Systems" title="Aircraft readiness" />
          <div className="space-y-3">
            {[
              { l: "ENG #1 GE90-115B", v: 92, ok: true },
              { l: "ENG #2 GE90-115B", v: 93, ok: true },
              { l: "Hydraulics", v: 100, ok: true },
              { l: "Avionics", v: 100, ok: true },
              { l: "Fuel quantity", v: 86, ok: true },
              { l: "BHCT advisory", v: 65, ok: false },
            ].map((s) => (
              <div key={s.l}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono">{s.l}</span>
                  <span className={s.ok ? "text-success" : "text-warning"}>{s.v}%</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div className={"h-full " + (s.ok ? "bg-success" : "bg-warning")} style={{ width: `${s.v}%` }} />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}

function Stat({ label, value, dark }: { label: string; value: string; dark?: boolean }) {
  return (
    <div className={"rounded-md p-2 " + (dark ? "bg-secondary/40" : "bg-white/10")}>
      <div className={"text-[10px] uppercase " + (dark ? "text-muted-foreground" : "opacity-70")}>{label}</div>
      <div className="font-mono text-sm">{value}</div>
    </div>
  );
}
